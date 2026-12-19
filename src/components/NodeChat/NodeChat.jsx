import './NodeChat.css'
import { initializeApp } from 'firebase/app'
import { addDoc, collection, getDocs, getFirestore, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore'
import * as firebase from 'firebase/app'
import { createContext, useContext, useEffect, useState } from 'react';

const firebaseConfig = {
    apiKey: import.meta.env.VITE_API_KEY,
    authDomain: import.meta.env.VITE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_APP_ID
};
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const userContext = createContext();

function NodeChat({size}){
  const [user, setUser] = useState({username: null, user_id: null});

  return (
    <userContext.Provider value={{user, setUser}}>
      <div className="chatWindow" style={{height: `${size}dvh`}}>
        <div className="title">nodeChat</div>
        {user.username ? <ChatApp/> : <SignIn/>}
      </div>
    </userContext.Provider>
  );
}

function ChatMessage({message}){
  const {user, setUser} = useContext(userContext);
  const {text, id , createdAt} = message; 
  const messageClass = id === user.username ? 'sent' : 'received';



  return(
    <div className={'message ' + messageClass}>
      <p> 
        {text}
      </p>
      <div className='usrTag'> {id + " :: " + createdAt.toDate()} </div>
    </div>
  )
}
function ChatApp(){
  const {user, setUser} = useContext(userContext);
  const [msgs, setMsgs] = useState([]);


  var messegesRef = null;

  useEffect(() => {
      messegesRef = query(
        collection(db, 'messages'), 
        orderBy("createdAt", "asc")
      );
    const livemsg = onSnapshot(messegesRef, (snapshot)=>{
      setMsgs(
        snapshot.docs.map(doc => ({
          id:doc.id, 
          ...doc.data()
        }))
      )
    });
    return () => livemsg();
  },[]);
  const [formValue, setFormValue] = useState('');

  const sendMessage = async(e) => {
    e.preventDefault();
    await addDoc(collection(db,"messages"),{
      id: user.username,
      text: formValue,
      createdAt: serverTimestamp()
    });
    console.log(msgs);

    setFormValue('');
  };

  return(
    <>
      <div className="chatContainer">
        {msgs.map(msg => <ChatMessage key={msg.id + msg.createdAt} message={msg} />)}
      </div>
      <form onSubmit={sendMessage}>
        <label data-domain="domain.com">
        <input type="text" value={formValue} onChange={(e) => setFormValue(e.target.value)} placeholder="enter message" />
        </label>
        <input type="submit" value="send"/>
      </form>
    </>
  )
}

function SignIn(){

  const {user, setUser} = useContext(userContext);
  function handleSignIn(e){
    e.preventDefault();
    const form = e.target; 
    const formData = new FormData(form)
    const user_data = formData.get('usr'); 
    setUser({username: user_data});
    console.log('logged in as ', user_data);
  }

  return(
    <>
      <form onSubmit={handleSignIn}>
        <label data-domain="domain.com">
        <input name="usr" type="text" placeholder="usr" />
        </label>
        <input type="submit" value="go"/>
      </form>
    </>
  )
}

export default NodeChat;
