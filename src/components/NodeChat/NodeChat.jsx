import './NodeChat.css'
import { initializeApp } from 'firebase/app'
import { collection } from 'firebase/firestore'
import * as firebase from 'firebase/app'
import { createContext, useContext, useState } from 'react';

const firebaseConfig = {
    apiKey: "AIzaSyD8gF2byf7ZLJPNvYcFY4sWPHZ4sWZ3X7I",
    authDomain: "exxtralife.firebaseapp.com",
    projectId: "exxtralife",
    storageBucket: "exxtralife.firebasestorage.app",
    messagingSenderId: "398073444030",
    appId: "1:398073444030:web:af9ba7a22f9f7552d690ef"
};

const app = initializeApp(firebaseConfig);

const userContext = createContext();

function NodeChat({size}){
  const [user, setUser] = useState({username: null, user_id: null});

  return (
    <userContext.Provider value={{user, setUser}}>
      <div className="chatWindow">
        <div className="title">nodeChat</div>
        {user.username ? <ChatApp/> : <SignIn/>}
      </div>
    </userContext.Provider>
  );
}

function ChatMessage({message}){
  const {user, setUser} = useContext(userContext);
  const {text, uid} = message; 
  const messageClass = uid === user.username ? 'sent' : 'received';

  return(
    <p className={'message ${messageClass}'}> 
      {text}
    </p>
  )
}
function ChatApp(){
  const messegesRef = collection('/messages');
  const query = messegesRef.orderBy('createdAt').limit(25);
  //const [messages] = useCollectionData(query ,{idField: 'id'});
  const [messages] = [];
  const [formValue, setFormValue] = useState('');

  const sendMessage = async(e) => {
    e.preventDefault();
    const {username} = user; 
    await messegesRef.add({
      text: formValue,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    })

    setFormValue('');
  };

  return(
    <>
      <div className="chatContainer">
        {messages && messages.map(msg => <ChatMessage key={msg.id} message={msg} />)}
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
