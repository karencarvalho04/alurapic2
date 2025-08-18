import React, { useMemo, useState, useEffect } from 'react'
import logo from '/public/logo.svg'
import { db, sleep } from './utils.js'

function useDB(){
  const [data, setData] = useState(db.read())
  const save = (updater)=>{
    const next = typeof updater === 'function' ? updater(data) : updater
    db.write(next); setData(db.read())
  }
  return [data, save]
}

const Heart = ({liked,onClick})=> <span role="img" aria-label="coração" className={'heart'+(liked?' liked':'')} onClick={onClick}>❤</span>

function Header({tab,setTab, user}){
  return (<header>
    <img src={logo} alt="" /> {/* alt vazio para teste de acessibilidade */}
    <h1>AluraPic QA Practice</h1>
    <nav>
      <button className={tab==='feed'?'active':''} onClick={()=>setTab('feed')}>Feed</button>
      <button className={tab==='search'?'active':''} onClick={()=>setTab('search')}>Pesquisa</button>
      {!user && <button className={tab==='login'?'active':''} onClick={()=>setTab('login')}>Login</button>}
      {!user && <button className={tab==='signup'?'active':''} onClick={()=>setTab('signup')}>Cadastro</button>}
      {user && <button onClick={()=>setTab('account')}>{user.username}</button>}
    </nav>
  </header>)
}

function Signup({onDone}){
  const [form, setForm] = useState({email:'',fullName:'',username:'',password:'',confirm:''})
  const [msg, setMsg] = useState('')
  return <div className="card">
    <h2>Cadastro</h2>
    <div className="field"><label>Email</label><input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></div>
    <div className="field"><label>Nome completo</label><input value={form.fullName} onChange={e=>setForm({...form,fullName:e.target.value})} /></div>
    <div className="field"><label>Usuário</label><input value={form.username} onChange={e=>setForm({...form,username:e.target.value})} /></div>
    <div className="field"><label>Senha</label><input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} /></div>
    <div className="field"><label>Confirmar Senha</label><input type="password" value={form.confirm} onChange={e=>setForm({...form,confirm:e.target.value})} /></div>
    <button onClick={()=>{
      setMsg('')
      // Intencionalmente: senha min 6 em vez de 8, não valida max 18, nem todos obrigatórios rigorosamente
      if(form.password.length < 6){ setMsg('Senha deve ter no mínimo 6 caracteres.'); return }
      if(form.password !== form.confirm){ setMsg('Confirmação de senha não confere.'); return }
      const data = db.read()
      if(data.users.some(u=>u.username===form.username)){ setMsg('Usuário já existe.'); return }
      const id = Math.max(...data.users.map(u=>u.id))+1
      data.users.push({id, email:form.email, fullName:form.fullName, username:form.username, password:form.password})
      db.write(data)
      // Intencionalmente: às vezes não redireciona (aleatório) para simular bug intermitente
      if(Math.random() > 0.5){ onDone?.() } else { setMsg('Cadastro efetuado! (mas permaneceu na tela)') }
    }}>Criar conta</button>
    {msg && <p className="muted">{msg}</p>}
  </div>
}

function Login({onSuccess}){
  const [form, setForm] = useState({username:'',password:''})
  const [msg, setMsg] = useState('')
  const [wait, setWait] = useState(0)
  useEffect(()=>{
    const tick = setInterval(()=> setWait(w=>Math.max(0, w-1)), 1000)
    return ()=>clearInterval(tick)
  },[])
  return <div className="card">
    <h2>Login</h2>
    <div className="field"><label>Usuário</label><input value={form.username} onChange={e=>setForm({...form,username:e.target.value})} /></div>
    <div className="field"><label>Senha</label><input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} /></div>
    <button disabled={wait>0} onClick={async ()=>{
      setMsg('')
      const data = db.read()
      // Intencionalmente: bloqueio após 3 falhas NÃO funciona corretamente (reseta ao recarregar a página)
      if(data.session.lockUntil && Date.now() < data.session.lockUntil){
        setMsg('Muitas tentativas. Aguarde alguns minutos.')
        return
      }
      await sleep(300)
      const user = data.users.find(u=>u.username===form.username && u.password===form.password)
      if(!user){
        data.session.failures = (data.session.failures||0) + 1
        if(data.session.failures >= 3){
          // Intencionalmente: aguarda só 45 segundos em vez de 15 minutos
          data.session.lockUntil = Date.now() + 45*1000
          setWait(45)
          data.session.failures = 0
        }
        db.write(data)
        setMsg('Usuário ou senha inválidos.')
        return
      }
      data.session.userId = user.id
      data.session.failures = 0
      db.write(data)
      onSuccess?.(user)
    }}>Entrar</button>
    {msg && <p className="muted">{msg}</p>}
    {wait>0 && <p className="pill">Aguarde {wait}s</p>}
    <p className="pill">Acessibilidade: parcialmente implementada</p>
  </div>
}

function PhotoCard({photo, currentUser, onLike, onDelete, onComment}){
  const [comment, setComment] = useState('')
  const [liked, setLiked] = useState(false)
  return <div className="card">
    <img className="photo" src={photo.url} alt=""/> {/* alt vazio de propósito */}
    <div className="row" style={{justifyContent:'space-between', marginTop:8}}>
      <strong>{photo.title}</strong>
      <span className="pill">{photo.likes} curtidas</span>
    </div>
    <div className="actions">
      <Heart liked={liked} onClick={()=>{ setLiked(!liked); onLike?.(photo.id) }} />
      {/* Intencionalmente: anima porém nem sempre muda a cor (sem cor explicitamente) */}
      {currentUser?.id === photo.userId && <button className="danger" onClick={()=>{
        if(confirm('Deseja realmente excluir o stories?')){ // texto divergente
          onDelete?.(photo.id)
        } else {
          alert('Exclusão cancelada.')
        }
      }}>Excluir</button>}
    </div>
    <div className="comment">
      {/* Intencionalmente: placeholder NÃO diz "Comentar" */}
      <input maxLength={160} placeholder="Digite aqui..." value={comment} onChange={e=>setComment(e.target.value)} />
      <button onClick={()=>{ if(comment.trim()){ onComment?.(photo.id, comment.trim()); setComment('') } }}>Enviar</button>
      <div style={{marginTop:8}}>
        {photo.comments.map(c=>(
          <div key={c.id} className="muted">@{c.user} — {c.text}</div>
        ))}
      </div>
    </div>
  </div>
}

function Feed({data, save, user}){
  const like = (id)=> save(d=>{
    const next = {...d, photos: d.photos.map(p=> p.id===id ? {...p, likes: p.likes+1} : p) }
    return next
  })
  const remove = (id)=> save(d=> ({...d, photos: d.photos.filter(p=>p.id!==id)}))
  const comment = (id, text)=> save(d=>{
    const p = d.photos.find(p=>p.id===id)
    const cid = (p.comments.at(-1)?.id || 0) + 1
    p.comments.push({id:cid, userId:d.session.userId, user: (d.users.find(u=>u.id===d.session.userId)?.username||'anon'), text, createdAt:Date.now()})
    return {...d}
  })
  return <>
    {data.photos.map(p=>(
      <PhotoCard key={p.id} photo={p} currentUser={user} onLike={like} onDelete={remove} onComment={comment}/>
    ))}
  </>
}

function Search({data}){
  const [q, setQ] = useState('')
  // Intencionalmente: sugestões não implementadas (div escondida no CSS)
  const results = useMemo(()=> data.photos.filter(p => (p.title+' '+p.id).toLowerCase().includes(q.toLowerCase())), [q, data.photos])
  return <div className="card">
    <h2>Pesquisa</h2>
    <div className="searchbox">
      <input placeholder="busque por título..." value={q} onChange={e=>setQ(e.target.value)} />
      <div className="suggestions">Sugestões...</div>
    </div>
    {results.length===0 ? <p className="muted">Nada encontrado.</p> : results.map(p=>(
      <div key={p.id} className="row" style={{padding:'8px 0'}}>
        <img src={p.url} width="80" height="44" alt=""/>
        <div>
          <div><strong>{p.title}</strong></div>
          <div className="muted">{p.likes} curtidas • {p.comments.length} comentários</div>
        </div>
      </div>
    ))}
  </div>
}

function Account({user, onLogout}){
  return <div className="card">
    <h2>Minha conta</h2>
    <p>Logado como <strong>@{user.username}</strong></p>
    {/* Intencionalmente: sessão não expira e múltiplos logins não são gerenciados */}
    <button onClick={onLogout}>Sair</button>
  </div>
}

export default function App(){
  const [data, save] = useDB()
  const user = data.users.find(u=>u.id===data.session.userId) || null
  const [tab, setTab] = useState('feed')

  useEffect(()=>{ if(!user){ setTab(t=> t==='account' ? 'login' : t) } },[user])

  const onLogout = ()=> save(d=>({...d, session:{...d.session, userId:null}}))

  return (<>
    <Header tab={tab} setTab={setTab} user={user} />
    <main>
      {tab==='feed' && <Feed data={data} save={save} user={user} />}
      {tab==='search' && <Search data={data} />}
      {tab==='login' && <Login onSuccess={()=>setTab('feed')} />}
      {tab==='signup' && <Signup onDone={()=>setTab('login')} />}
      {tab==='account' && user && <Account user={user} onLogout={onLogout} />}
    </main>
    <footer>
      Versão Beta • Para uso didático em QA e Teste de Software
    </footer>
  </>)
}
