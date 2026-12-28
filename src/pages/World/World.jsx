import { Link } from "react-router-dom";
import { suspend } from "suspend-react"
import * as THREE from 'three';
import { useState, Suspense, useCallback, useEffect, createContext, useContext } from 'react';
import { useRef } from "react";
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, DepthOfField, Bloom, BrightnessContrast, Vignette } from '@react-three/postprocessing'
import { MeshReflectorMaterial, useGLTF, Environment, OrbitControls, Html, Box, Instance, useProgress, Sky, Preload, Loader, QuadraticBezierLine} from '@react-three/drei'

import radio_data from '../../assets/radio/radio.json'
import bumper_data from '../../assets/radio/bumper.json'

import './World.css';

import image1Url from '../../assets/posters/anniversary/oneyear-card.png'
import loop from "../../assets/posters/loop/ticket.png"
import ncity from "../../assets/posters/ncity/ncity.png"
import three from "../../assets/posters/three/three.png"
import lite from "../../assets/posters/liteone/ticket.png"
import kei from "../../assets/posters/kei/censored-ticket.png"
import SingleTicket from '../../components/SideBySideCards/SingleTicket';

import playbutton from '../../assets/radio/media-buttons/Play.svg'
import forwardbutton from '../../assets/radio/media-buttons/forward.svg'
import pausebutton from '../../assets/radio/media-buttons/Pause.svg'
import xlfloat from '../../assets/logos/sideways.svg'
import { PI } from "three/tsl";
import NodeChat from "../../components/NodeChat/NodeChat";

const color_scheme = [0xFF006B, 0xFFFFC0, 0xFFFFFF];
const PlaybackContext = createContext();
const cursorContext = createContext();

function radio_path(filename){
  var basepath = '../../assets/radio/songs/' + filename + '.mp3';
  console.log(basepath);
  return basepath;
}

function WorldMapModel({onPointerDown, onPointerEnter, onPointerLeave}){
  const groupRef = useRef();
    //const { scene, materials } = useGLTF('../../../public/models/cities/london/mec.glb');
    const { scene, materials } = useGLTF('https://nmjscvh6o8hvqmiy.public.blob.vercel-storage.com/londontwo-2.glb');

    return (
      <>
        <primitive  onPointerDown = {(event) => onPointerDown(event)} scale={[0.2, 0.2, 0.2]} position={[0, -0.23, 0]} rotation={[0, -2.4, 0]} ref={groupRef} object={scene} /> 
      </>
    )
}

function SpatialCursor({position, colour, type}){
  return(
    <>
    <Html 
      //transform
      //rotation={[Math.PI / 2, 0, 0]}
      center={true}
      position={position}>
      <div className="markerOuter" style={{outlineColor: `#${colour.toString(16)}` }}>
      </div>
    </Html>
    <pointLight
        position={position}
        color={colour}
        intensity={1.4}
        distance={42}
        decay={1.5}
      />
    </>
  )
} 



function Node({node_id, onclick, position, colour, title}){
  var children = [];
  const ref = useRef();
  const [nodeColor, setColor] = useState(new THREE.Color().setHex(colour));
  const {cursorState, setCState} = useContext(cursorContext);

  const r_hover = (event) => {
    setColor( new THREE.Color().setHex(0xFF006B));
    setCState('default');
  };
  const hover = (event) => {
    setColor( new THREE.Color().setHex(0x4F4F4F));
    setCState('pointer');
  };
  return(
    <>
    <Html
      transform
      rotation={[-Math.PI / 2, 0, 0]}
      scale={[0.3,0.3,0.3]}
      position={[0.6 + position[0], position[1], position[2]]}
    >  
      <div className="node-tag" style={{color:'#030305', width: '100px',  margin:'0px' , padding:'0px', letterSpacing: '-0.05em', textAlign:"left"}}>
        {title}
      </div>
    </Html>
    <Box ref={ref} onPointerDown={(event)=>{onclick(event, node_id); hover(event)}} onPointerLeave={(event=>r_hover(event))} onPointerEnter={(event)=>hover(event)} position={position} scale={[0.2,0.1,0.2]}>
      <meshBasicMaterial
          toneMapped={false}
          color={nodeColor}
        />
    </Box>

    <pointLight
        position={position}
        color={nodeColor}
        intensity={0.6}
        distance={20}
        decay={2.5}
      />
    </>
  )
} 

function LoadingScreen(){
  const { active, progress, errors, item, loaded, total } = useProgress();
  
  return(
    <Html>
      <h1>exxtralife</h1>
    </Html>
  );
}

function WorldMap({OpenChat, ready,tracknumber,onPointerMove, onPointerEnter, onPointerLeave}){
  
  const [deltaPos, setDeltaPos] = useState([0,0,0]);
  const [pointerPos, setPointer] = useState([0,0,0]);
  const [Nodes, addNode] = useState([{title:'exxtralife:general', id: 0, color:color_scheme[2], position: [0.1, 0.09, -0.5]}]);
  const [cameraFocusPoint, setCameraFocus] = useState([0,0,0]);

  const handle3DPointer = (e) => {
    setPointer(e.intersections[0].point);
  };
  const exit3DPointer = (e) => {
    onPointerLeave();
  };

  const enter3DPointer = (e) => {
    onPointerEnter();
  };
  const degtorand = (deg) => {
   var pi = Math.PI; 
   return deg * (pi/180);
  };

  var previous_camera_focus;
  const FocusNode = (event, node_id) => {
    console.log(node_id);
    //previous_camera_focus = cameraFocusPoint;
    //setCameraFocus(event.intersections[0].point);
    OpenChat();
  }

  const CreateNode = (event) => {
    if(event.intersections.length < 1){return;}
    var xyz = event.intersections[0].point;
    //addNode((prev => [...prev, {id: prev.length, position: xyz}]));
  }

  /*useFrame(() => {
    setCameraFocus(THREE.MathUtils.lerp(previous_camera_focus, cameraFocusPoint, 0.2 * delta));
  });*/

  return(
  <>
  <Canvas camera={{fov: 55}}>

    <Suspense fallback={null}>
    <Preload all />
    {ready && <Track/>}
    {!ready && <StaticTower/>}
      <Sky/>
      <WorldMapModel onPointerDown={CreateNode} onPointerMove={handle3DPointer}/>
      {Nodes.map((node) => (
        <Node onclick={FocusNode} title={node.title} position={node.position} key={node.id.toString()} node_id={node.id} colour={0xFF006B}/>
      ))}
      <Environment preset="city" />
      <OrbitControls maxDistance={27} minDistance={8} maxPolarAngle={degtorand(85)} target={[0,0,0]} />

        <mesh rotation={[-Math.PI / 2, 0, 0]} scale={800} position={[0,-0.235,0]} onPointerMove={(e)=>handle3DPointer(e)}>
          <planeGeometry width={400} height={40}/>
          <MeshReflectorMaterial
            color={new THREE.Color('white')}
            resolution={2048}
            blur={[10,100]}
            depthScale={20.5}
            mixContrast={1.5}
          />
        </mesh>
    </Suspense>
  </Canvas>
  <Loader  
    dataInterpolation={(p) => `initializing ${p.toFixed(0)}%`}
    barStyles={{
      background:'#FF006B',
      height: 3,
      transition: 'all 1s'
    }}
    containerStyles={{
      background: '#FAFAFB'
    }}
    innerStyles={{
      background: '#FAFAFB'
    }}
    dataStyles={{
      color: '#ff006b',
      background: '#FAFAFB',
    }}
    initialState={(active) => active}
    />
  </>
  )
}

function World() {

  const toggleRef = useRef();
  const mapRef = useRef();
  const ticketRef = useRef(0);

  const [cursorState, setCState] = useState('default');
  const CursorIn = ()=>{
    setCState('crosshair');
  };

  const CursorOut = ()=>{
    setCState('pointer');
  };

  const [height, setHeight] = useState(0);
  const [xlHeight, setXHeight] = useState(0);
  const xl_ref = useRef();
  var toggle = true;

  const resizeXL = () => {
    if(xlHeight == 50) {
      setXHeight(0);
      setHeight(0);
      setChatWidth(0);
    } 

    else if (xlHeight == 0) {
      setXHeight(50);
      setChatWidth(0);
      setHeight(0);
    }
  };

  const [chatWidth, setChatWidth] = useState(0);
  const resizeHeight = useCallback(() => {
    if (height == 0){ 
      setChatWidth(0);
      setHeight(100); 
      setXHeight(0);
    }

    else if(height == 100) 
    {
      setChatWidth(0);
      setXHeight(0);
      setHeight(0); 
    } 
    console.log(toggle);
  }, [height]);

  const OpenChat = () => {
    
    if(chatWidth > 0){
      setChatWidth(0);
      setXHeight(0);
      setHeight(0);
    }

    else{
      setChatWidth(80);
      setXHeight(0);
      setHeight(0);
    }
  };
    
  const [MediaImage, MediaButtonControl] = useState(playbutton);
  const [isPlaying, PlayPause] = useState(false);
  const [track_number, setTrack] = useState(0);
  const [tracks_played, setTracksPlayed] = useState([]);
  const audioref = useRef();

  const ForwardButton = ()=>{

    const check_track = (track) => {
      if(tracks_played.length == 0){ return true; }
      for(var i = 0; i < tracks_played.length; i++){
        if(track == tracks_played[i].track_number) {
          return false;
        }
      }
      return true;
    }

    const next_track = () => {
      var next = 0;
      do{

        var song_superset = new Set([...Array(radio_data.length).keys()]);
        var unplayed_songs = song_superset.difference(new Set(tracks_played));


        next = Array.from(unplayed_songs)[Math.floor(Math.random() * unplayed_songs.size)];
        
        console.log(tracks_played.includes(next));
        console.log(next);
        console.log("size", unplayed_songs.size);
        if(tracks_played.length == radio_data.length){
          console.log('done');
          next = Math.floor(Math.random() * radio_data.length);
          setTracksPlayed([next]);
          window.location.reload();
          return next;
        }
      }
      while(tracks_played.includes(next));

      setTracksPlayed([...tracks_played, next]);
      console.log(tracks_played);
      return next;
    };

    setTrack(next_track());
    audioref.current.play();
  };

  const MediaButton = ()=>{
    if(MediaImage == playbutton){ 
      if(!tracks_played.includes(track_number)){
        setTracksPlayed([...tracks_played, track_number]);
      }
      MediaButtonControl(pausebutton)
      PlayPause(true); 
    }
    if(MediaImage == pausebutton){ 
      MediaButtonControl(playbutton); 
      PlayPause(false); 
    }
  }

  const MenuSwitch = (p) => {
    setXHeight(0);
    switch (p) {
      case 0:
        setHeight(100);
        setChatWidth(0);
        break;
      case 1:
        open("mailto:data@exxtralife.net")
        setHeight(0);
        setChatWidth(0);
        break;
      case 2:
        setHeight(0);
        setChatWidth(0);
        break;
    }
  }; 

  return (
    <>
    <cursorContext.Provider value={{cursorState, setCState}}>
    <PlaybackContext.Provider value={{track_number, ForwardButton}}>
    <div className='mapToggle' id="homebar" ref={toggleRef} onClick={resizeHeight}></div>
    <audio ref={audioref} src="/radio/beeper/beep.wav"/>
    <div className="displayPane">
      <div className="world-map" style={{cursor: cursorState}} ref={mapRef}> 
        <WorldMap OpenChat={OpenChat} ready={isPlaying} tracknumber={track_number}/>
      </div>

      <div className="controls" style={{filter: `grayscale(${xlHeight}%)`}}>
        <img src={MediaImage} onClick={MediaButton}/>
        <img src={forwardbutton} onClick={ForwardButton}/>
        <div className="songdata">
          <h3>{radio_data[track_number].artist}</h3>
          <p>{radio_data[track_number].songname}</p>
        </div>
      </div>

      <NodeChat setHeight={setChatWidth} size={chatWidth}/>

      <div className="xlfloat">
        <div className="xldata">
        </div>
        <img src={xlfloat} style={{filter: `grayscale(${xlHeight}%)`}} onClick={resizeXL}/>
      </div>

      <div className="world-page" style={{height: `${height}dvh`, WebkitFilter: `blur(${100 - height}px)`,filter: `blur(${100 - height}px)`}} ref={ticketRef}>
        <SingleTicket onClick={()=>{open('https://ra.co/events/2607010')}} url1={ncity}/>
        <SingleTicket url1={kei}/>
        <SingleTicket url1={image1Url}/>
        <SingleTicket url1={loop}/>
        <SingleTicket url1={three} onClick={()=>{open('/old/')}}/>
        <SingleTicket url1={lite}/>
      </div>
      <div className="alt-menu" style={{height: `${xlHeight}dvh`}} ref={xl_ref}>
        <ul>
          <li onClick={()=>MenuSwitch(0)}> History</li>
          <li onClick={()=>MenuSwitch(1)}> Radio Request </li>
          <li onClick={()=>MenuSwitch(2)}>Downloads</li>
        </ul>
      </div>
      <div className="city-chat" style={{height: `${xlHeight}dvh`}} ref={xl_ref}>
      </div>
    </div>
    </PlaybackContext.Provider>
    </cursorContext.Provider>
    </>
  );
}

function StaticTower({radius = 3, obj = new THREE.Object3D() })
{
  const ref = useRef();

  const circle_xy = (r, theta) => {
    var x = r * Math.cos(theta);
    var y = r * Math.sin(theta);
    return { x, y};
  };

  const state = useThree();
  var lr = 64 - 6; 
   useFrame((state, delta, clock) => {
    for(let i = 0; i < lr; i++){
      var pi = Math.PI; 
      var segment_angle = ((2 * pi)/lr);
      var theta = i * segment_angle;
      var calc = circle_xy(radius, theta);


      obj.position.set(calc.x, 0, calc.y);
      obj.scale.set(0.1 ,0.05,1);
      obj.rotation.set(-pi/2 , 0, (2 * pi) - theta);
      obj.updateMatrix();
      ref.current.setMatrixAt(i, obj.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });
    return (
      <instancedMesh position={[-5.4,1,2.9]}ref={ref} args={[null, null, lr]} scale={2}>
        <planeGeometry width={1} height={1}/>
        <meshBasicMaterial color={new THREE.Color(0xFF006B)}/> 
      </instancedMesh>
    );
}

function Track({radius = 3, obj = new THREE.Object3D() })
{
  const {track_number, ForwardButton} = useContext(PlaybackContext);

  const ref = useRef();
  const circle_xy = (r, theta) => {
    var x = r * Math.cos(theta);
    var y = r * Math.sin(theta);
    return { x, y};
  };
  var {gain, context, update, data, source} = suspend(
    () => createAudio(radio_data[track_number].src),
    [radio_data[track_number].src],
  );

  source.onended = ()=>{
    console.log(context.currentTime);
    console.log(source.buffer.duration);
    console.log(source.buffer.length);
    if(context.currentTime > source.buffer.duration){
      ForwardButton();
      context.resume();
      console.log(context.state)
    }
  }

  useEffect(() => {
    gain.connect(context.destination);
    return () => { 
      //source.stop();
      console.log("cleanup");
      gain.disconnect();
    };
  }, [gain, context, source]);
  const state = useThree();

  var lr = data.length - 6; 
   useFrame((state, delta, clock) => {
    var avg = update();

    state.camera.fov = 55 - ((avg/70));
    state.camera.updateProjectionMatrix();

    for(let i = 0; i < lr; i++){
      var pi = Math.PI; 
      var segment_angle = ((2 * pi)/lr);
      var theta = i * segment_angle;
      var scaling_factor = (data[i]/125);
      var calc = circle_xy(radius, theta);

      obj.position.set(calc.x, 0, calc.y);
      obj.scale.set(0.1 + scaling_factor,0.05,1);
      const s_const = ((theta * 0.2) + (2 * state.clock.elapsedTime));

      obj.rotation.set(-pi/2 + 0, 0, (2 * pi) - theta );
      obj.updateMatrix();
      ref.current.setMatrixAt(i, obj.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });
  //ref.current.instanceMatrix.needsUpdate = true;
    return (
      <instancedMesh position={[-5.4,1,2.9]}ref={ref} args={[null, null, lr]} scale={2}>
        <planeGeometry width={1} height={1}/>
        <meshBasicMaterial color={new THREE.Color(0xFF006B)}/> 
      </instancedMesh>
    );

}

function VisualiserTail({index}){
  return(
    <Instance>

    </Instance>
  )
}

async function createAudio(url){
  Window = typeof AudioContext;
  const res = await fetch(url);
  const buffer = await res.arrayBuffer();

  const context = new (window.AudioContext || window.webkitAudioContext)();
  const source = context.createBufferSource();

  source.buffer = await new Promise((res)=> {
    context.decodeAudioData(buffer, res);
  });
  source.start(0);

  const gain = context.createGain();
  const analyser = context.createAnalyser();

  analyser.fftSize = 128;
  analyser.smoothingTimeConstant = 0.9;
  source.connect(analyser);
  analyser.connect(gain);

  const buffer_length = analyser.frequencyBinCount;
  const data = new Uint8Array(buffer_length);
  data.avg = 0;

  console.log('function called');
  const update = ()=>{
    analyser.getByteFrequencyData(data);
    return(data.avg = data.reduce(
      (prev, cur) => prev + cur / data.length, 0
    ));
  };
  return{ context, source, gain, data, update}
}

export default World;
