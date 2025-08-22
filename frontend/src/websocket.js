export function connectProjectWS(projectId){
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
  const url = API_URL.replace('http', 'ws') + `/ws/projects/${projectId}`
  return new WebSocket(url)
}
