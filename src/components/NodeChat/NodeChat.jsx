import './NodeChat.css'
import { initializeApp } from 'firebase/app'
import { addDoc, collection, getDocs, getFirestore, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore'
import * as firebase from 'firebase/app'
import { createContext, useContext, useEffect, useRef, useState } from 'react';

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

function NodeChat({size, setHeight}){
  const [user, setUser] = useState({username: null, user_id: null});

  return (
    <userContext.Provider value={{user, setUser}}>
      <div className="chatWindow" style={{height: `${size}dvh`}}>
        <div className="closeChat" onClick={()=>{setHeight(0)}}>{' close chat'}</div>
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

  const date_convert = (unix_timestamp) => {
    if(unix_timestamp){
      var date = new Date(unix_timestamp * 1000);
      var [day, month, year, hours, minutes, seconds] = 
        [date.getDay(), date.getMonth(), date.getFullYear(), date.getHours(), date.getMinutes(), date.getSeconds()]
      var days = ["Mon", "Tue", "Wed", "Thurs", "Fri", "Sat", "Sun"];
      return (days[day]+ '-' + month + '-' + year + '  ' + hours + ':' + minutes + ':' + seconds);
    }

    return "errrrrr";
  };


  return(
    <div className={'message ' + messageClass}>
      <p> 
        {text}
      </p>
      <div className='usrTag'> {id + " :: " + date_convert(createdAt)} </div>
    </div>
  )
}
function ChatApp(){
  const {user, setUser} = useContext(userContext);
  const [msgs, setMsgs] = useState([]);
  const scrlRef = useRef();

  var messegesRef = null;

  const scrollTo = (ref) => {
      ref.current.scrollIntoView({ behavior: "smooth", inline: "center" });
  };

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

    scrollTo(scrlRef);
    return () => {
      livemsg();
    }
  },[scrlRef]);
  const [formValue, setFormValue] = useState('');

  const sendMessage = async(e) => {
    if(formValue.length > 1){
      e.preventDefault();
      await addDoc(collection(db,"messages"),{
        id: user.username,
        text: formValue,
        createdAt: serverTimestamp()
      });
    }

    setFormValue('');
    scrollTo(scrlRef);
  };

  return(
    <>
      <div className="chatContainer">
        <div className="chat-context-tag">{'[oldest-message]'}</div>
        {msgs.map((msg, index) => <ChatMessage key={msg.id + index.toString()} message={msg} />)}
        <div className="chat-context-tag">{'[up-to-date]'}</div>
        <div ref={scrlRef}></div>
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
    var user_data = formData.get('usr'); 
    if (user_data == "admin@exxtralife"){
      user_data = 'this-user-tried-to-be-admin';
    }

    const username_sanity = (usrname) => { 
      return usrname.replaceAll(' ','-');
      
    };

    setUser({username: username_sanity(user_data)});
    console.log('logged in as ', username_sanity(user_data));
  }

  return(
    <>
      <div className="chatContainer">
       <div className="message sent announcement" onClick={() => {open('https://ra.co/events/2607010')}}>
          <p>
          {'[announcement] → exxtralife&city january 8th !! tickets on RA (click to buy tickets)'}
          </p>
        </div>
      </div>
      <form onSubmit={handleSignIn}>
        <label data-domain="domain.com">
        <input name="usr" type="text" placeholder="[identify yourself] → enter your username" />
        </label>
        <input type="submit" value="go"/>
      </form>
    </>
  )
}

export default NodeChat;
