import {
  findNoteForBoostnoteUrl,
  getBoostnoteUrlDestination,
  parseBoostnoteUrl
} from 'browser/main/lib/boostnoteUrl'

const notes = [
  {
    key: 'note-1',
    title: 'grocery list',
    storage: 'storage-1',
    folder: 'folder-1'
  },
  {
    key: 'note-2',
    title: 'Release Notes',
    storage: 'storage-2',
    folder: 'folder-2'
  }
]

test('parseBoostnoteUrl() parses supported find and note URLs', () => {
  expect(parseBoostnoteUrl('boostnote://find/grocery_list')).toEqual({
    action: 'find',
    value: 'grocery_list'
  })
  expect(parseBoostnoteUrl('boostnote://note/note-1')).toEqual({
    action: 'note',
    value: 'note-1'
  })
})

test('parseBoostnoteUrl() rejects unsupported URLs', () => {
  expect(parseBoostnoteUrl('https://boostnote.io')).toBeNull()
  expect(parseBoostnoteUrl('boostnote://unknown/value')).toBeNull()
  expect(parseBoostnoteUrl('boostnote://find/')).toBeNull()
})

test('findNoteForBoostnoteUrl() supports key and normalized title lookup', () => {
  expect(findNoteForBoostnoteUrl(notes, 'boostnote://note/note-2')).toBe(
    notes[1]
  )
  expect(findNoteForBoostnoteUrl(notes, 'boostnote://find/grocery_list')).toBe(
    notes[0]
  )
})

test('getBoostnoteUrlDestination() opens matching notes directly', () => {
  expect(
    getBoostnoteUrlDestination(notes, 'boostnote://find/release-notes')
  ).toEqual({
    pathname: '/storages/storage-2/folders/folder-2',
    search: 'key=note-2'
  })
})

test('getBoostnoteUrlDestination() falls back to search for missing find matches', () => {
  expect(getBoostnoteUrlDestination(notes, 'boostnote://find/missing')).toEqual(
    {
      pathname: '/searched/missing',
      search: ''
    }
  )
})
