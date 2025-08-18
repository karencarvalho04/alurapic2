export const db = {
  read() {
    const raw = localStorage.getItem('qa-db')
    if(!raw){
      const initial = {
        users: [{id:1, email:'demo@demo.com', fullName:'Usuário Demo', username:'demo', password:'123456'}], // NOTE: password min 6 (intencionalmente incorreto)
        session: { userId: null, failures: 0, lockUntil: 0 },
        photos: [
          {id:1, userId:1, url:'https://picsum.photos/seed/1/900/500', title:'Pôr do sol', likes:0, createdAt:Date.now(), comments:[]},
          {id:2, userId:1, url:'https://picsum.photos/seed/2/900/500', title:'Cidade', likes:2, createdAt:Date.now(), comments:[{id:1,userId:1,text:'Foto top!', createdAt:Date.now()}]}
        ]
      }
      localStorage.setItem('qa-db', JSON.stringify(initial))
      return initial
    }
    return JSON.parse(raw)
  },
  write(data){ localStorage.setItem('qa-db', JSON.stringify(data)) }
}

export const sleep = (ms)=> new Promise(r=>setTimeout(r, ms))
