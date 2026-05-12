import queryString from 'query-string'

function normalizeSearchText(text) {
  return text
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function parseBoostnoteUrl(rawUrl) {
  let url
  try {
    url = new URL(rawUrl)
  } catch (error) {
    return null
  }

  if (url.protocol !== 'boostnote:') {
    return null
  }

  const action = url.hostname
  if (action !== 'find' && action !== 'note') {
    return null
  }

  const rawValue =
    url.pathname.replace(/^\/+/, '') ||
    url.searchParams.get(action === 'find' ? 'q' : 'key') ||
    ''
  const value = decodeURIComponent(rawValue).trim()
  if (value.length === 0) {
    return null
  }

  return { action, value }
}

export function findNoteForBoostnoteUrl(notes, boostnoteUrl) {
  const parsedUrl = parseBoostnoteUrl(boostnoteUrl)
  if (parsedUrl == null) {
    return null
  }

  if (parsedUrl.action === 'note') {
    return notes.find(note => note.key === parsedUrl.value) || null
  }

  const normalizedValue = normalizeSearchText(parsedUrl.value)
  return (
    notes.find(note => {
      const title = note.title || ''
      return (
        note.key === parsedUrl.value ||
        title.toLowerCase() === parsedUrl.value.toLowerCase() ||
        normalizeSearchText(title) === normalizedValue
      )
    }) || null
  )
}

export function getBoostnoteUrlDestination(notes, boostnoteUrl) {
  const parsedUrl = parseBoostnoteUrl(boostnoteUrl)
  if (parsedUrl == null) {
    return null
  }

  const note = findNoteForBoostnoteUrl(notes, boostnoteUrl)
  if (note != null) {
    return {
      pathname: `/storages/${note.storage}/folders/${note.folder}`,
      search: queryString.stringify({ key: note.key })
    }
  }

  if (parsedUrl.action === 'find') {
    return {
      pathname: `/searched/${encodeURIComponent(parsedUrl.value)}`,
      search: ''
    }
  }

  return null
}
