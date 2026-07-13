const BASE_URL = '/api'

async function request(url, options = {}) {
  const res = await fetch(`${BASE_URL}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: '请求失败' }))
    throw new Error(err.detail || '请求失败')
  }
  return res.json()
}

export function getSpecies() {
  return request('/species')
}

export function createSpecies(data) {
  return request('/species', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function getIndividuals(params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') query.append(k, v)
  })
  return request(`/individuals?${query.toString()}`)
}

export function createIndividual(data) {
  return request('/individuals', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateIndividual(id, data) {
  return request(`/individuals/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function deleteIndividual(id) {
  return request(`/individuals/${id}`, {
    method: 'DELETE',
  })
}

export function calculatePairing(fatherId, motherId) {
  return request('/calculate', {
    method: 'POST',
    body: JSON.stringify({ fatherId, motherId }),
  })
}

export function exportData() {
  return fetch(`${BASE_URL}/export`).then(res => {
    if (!res.ok) throw new Error('导出失败')
    return res.blob()
  })
}

export function importData(file) {
  const formData = new FormData()
  formData.append('file', file)
  return fetch(`${BASE_URL}/import`, {
    method: 'POST',
    body: formData,
  }).then(res => {
    if (!res.ok) throw new Error('导入失败')
    return res.json()
  })
}
