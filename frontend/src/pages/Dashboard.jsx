import React, { useEffect, useState, useRef } from 'react'
import { api, authHeader } from '../api'
import { connectProjectWS } from '../websocket'

export default function Dashboard({ token }){
  const [projects, setProjects] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [tasks, setTasks] = useState([])
  const wsRef = useRef(null)

  const fetchProjects = async () => {
    const res = await api.get('/projects/', authHeader(token))
    setProjects(res.data)
    if(res.data.length && !activeId){
      setActiveId(res.data[0].id)
    }
  }

  const createProject = async () => {
    const name = prompt('Project name')
    if(!name) return
    await api.post('/projects/', {name}, authHeader(token))
    fetchProjects()
  }

  const fetchTasks = async (pid) => {
    const res = await api.get(`/projects/${pid}/tasks/`, authHeader(token))
    setTasks(res.data)
  }

  const createTask = async () => {
    const title = prompt('Task title')
    if(!title) return
    await api.post(`/projects/${activeId}/tasks/`, {title, description:''}, authHeader(token))
    fetchTasks(activeId)
  }

  const updateTask = async (id, patch) => {
    await api.patch(`/projects/${activeId}/tasks/${id}`, patch, authHeader(token))
    fetchTasks(activeId)
  }

  useEffect(()=>{ fetchProjects() },[])
  useEffect(()=>{
    if(activeId){
      fetchTasks(activeId)
      if(wsRef.current){ wsRef.current.close() }
      const ws = connectProjectWS(activeId)
      ws.onmessage = (e)=>{
        const msg = JSON.parse(e.data)
        if(['task_created','task_updated','task_deleted'].includes(msg.event)){
          fetchTasks(activeId)
        }
      }
      wsRef.current = ws
    }
  },[activeId])

  const column = (status,title) => (
    <div style={{flex:1, padding:10, border:'1px solid #ddd', borderRadius:8, margin:6}}>
      <h4>{title}</h4>
      {tasks.filter(t=>t.status===status).map(t=>(
        <div key={t.id} style={{background:'#fafafa', border:'1px solid #eee', padding:8, borderRadius:6, marginBottom:8}}>
          <b>{t.title}</b>
          <div style={{fontSize:12, color:'#666'}}>{t.description}</div>
          <div style={{marginTop:6, display:'flex', gap:6}}>
            {status!=='todo' && <button onClick={()=>updateTask(t.id,{status:'todo'})}>To-Do</button>}
            {status!=='in_progress' && <button onClick={()=>updateTask(t.id,{status:'in_progress'})}>In Progress</button>}
            {status!=='done' && <button onClick={()=>updateTask(t.id,{status:'done'})}>Done</button>}
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <div style={{padding:20, fontFamily:'Inter, system-ui'}}>
      <div style={{display:'flex', alignItems:'center', gap:10}}>
        <h2>Dashboard</h2>
        <button onClick={createProject}>New Project</button>
        <button onClick={createTask} disabled={!activeId}>New Task</button>
        <select value={activeId || ''} onChange={(e)=>setActiveId(parseInt(e.target.value))}>
          <option value="" disabled>Select project</option>
          {projects.map(p=>(<option key={p.id} value={p.id}>{p.name}</option>))}
        </select>
      </div>
      <div style={{display:'flex', gap:8, marginTop:12}}>
        {column('todo','To-Do')}
        {column('in_progress','In Progress')}
        {column('done','Done')}
      </div>
    </div>
  )
}
