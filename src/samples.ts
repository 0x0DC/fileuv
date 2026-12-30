import text from './samples/text.txt?raw'
import image from './samples/picture.png?inline'

export const examples = ['text', 'image', 'empty', 'partial'] as const
export type Example = typeof examples[number]
export function sample(id: Example, italian: boolean): File {
  const name = (it: string, en: string) => italian ? it : en
  switch (id) {
    case 'text': return new File([italian ? text : 'Hello, FileUV!\nA small plain text file in UTF-8.\n'], name('testo.txt', 'text.txt'), {type: 'text/plain'})
    case 'image': {
      const bytes = Uint8Array.from(atob(image.split(',')[1]), c => c.charCodeAt(0))
      return new File([bytes], name('immagine-png.txt', 'picture-png.txt'), {type: 'text/plain'})
    }
    case 'empty': return new File([], name('vuoto.txt', 'empty.txt'), {type: 'text/plain'})
    case 'partial': return new File([Uint8Array.of(0x89, 0x50, 0x4e, 0x47)], name('incompleto.png', 'incomplete.png'), {type: 'image/png'})
  }
}
