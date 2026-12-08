import { Link } from "react-router-dom";
import { suspend } from "suspend-react"
import * as THREE from 'three';
import { useState, Suspense, useCallback, useEffect, createContext, useContext } from 'react';
import { useRef } from "react";
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom } from '@react-three/postprocessing'
import { MeshReflectorMaterial, useGLTF, Environment, OrbitControls, Html, Box, Instance, useProgress} from '@react-three/drei'
import radio_data from '../../assets/radio/radio.json'
import bumper_data from '../../assets/radio/bumper.json'

import './World.css';

import image1Url from '../../assets/posters/anniversary/oneyear-card.png'
import loop from "../../assets/posters/loop/ticket.png"
import three from "../../assets/posters/three/three.png"
import lite from "../../assets/posters/liteone/ticket.png"
import kei from "../../assets/posters/kei/censored-ticket.png"
import SingleTicket from '../../components/SideBySideCards/SingleTicket';

import playbutton from '../../assets/radio/media-buttons/Play.svg'
import forwardbutton from '../../assets/radio/media-buttons/forward.svg'
import pausebutton from '../../assets/radio/media-buttons/Pause.svg'
import xlfloat from '../../assets/logos/sideways.svg'
import { PI } from "three/tsl";

const color_scheme = [0xFF006B, 0xFF006B, 0xFFFFFF];
const PlaybackContext = createContext();

function radio_path(filename){
  var basepath = '../../assets/radio/songs/' + filename + '.mp3';
  console.log(basepath);
  return basepath;
}

function WorldMapModel({onPointerMove, onPointerEnter, onPointerLeave}){
  const groupRef = useRef();
    //const { scene, materials } = useGLTF('../../../public/models/cities/london/mec.glb');
    const { scene, materials } = useGLTF('https://nmjscvh6o8hvqmiy.public.blob.vercel-storage.com/MirrorsEdgeCatalyst.glb');

    return (
      <>
        <primitive  scale={[0.2, 0.2, 0.2]} position={[0, -0.23, 0]} rotation={[0, -2.4, 0]} ref={groupRef} object={scene} /> 
      </>
    )
}

function SpatialCursor({position, colour, type}){
  return(
    <>
    <Html 
      //transform
      //sprite
      //occlude={true}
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



function Node({onclick, position, colour, type}){
  var children = [];
  const ref = useRef();
  const hover = (event) => {
    ref.current.material.color = new THREE.Color().setHex(0xFFAAFF);
  };
  return(
    <>
    <Box ref={ref} onPointerDown={(event)=>onclick(event)} onPointerOver={(event)=>hover(event)}position={position} scale={[0.2,0.1,0.2]}>
      <meshBasicMaterial
          toneMapped={false}
          color={new THREE.Color().setHex(colour)}
        />
    </Box>

    <pointLight
        position={position}
        color={colour}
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
    <div className="loadingScreen">
      <div className="loadingBar">{progress}%</div>
    </div>
  );
}

function WorldMap({ready,tracknumber,onPointerMove, onPointerEnter, onPointerLeave}){
  
  const [deltaPos, setDeltaPos] = useState([0,0,0]);
  const [pointerPos, setPointer] = useState([0,0,0]);
  const [Nodes, addNode] = useState([]);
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
  const FocusNode = (event) => {
    previous_camera_focus = cameraFocusPoint;
    setCameraFocus(event.intersections[0].point);
  }

  /*useFrame(() => {
    setCameraFocus(THREE.MathUtils.lerp(previous_camera_focus, cameraFocusPoint, 0.2 * delta));
  });*/

  return(
  <>
  <Suspense fallback={<LoadingScreen/>}>
  <Canvas camera={{fov: 55}}>
    <Suspense fallback={null}>
    <Bloom mipmapBlur/>

    {ready && <Track/>}
    {!ready && <StaticTower/>}
      <SpatialCursor position={pointerPos} colour={0xFF006B}/>
      <WorldMapModel onPointerMove={handle3DPointer}/>
      <Node onclick={FocusNode} position={[0,0.09,0]} colour={0xFF006B}/>
      <Environment preset="city" />
      <OrbitControls minDistance={12} maxPolarAngle={degtorand(85)} target={[0,0,0]} />

        <mesh rotation={[-Math.PI / 2, 0, 0]} scale={800} position={[0,-0.4,0]} onPointerMove={(e)=>handle3DPointer(e)}>
          <planeGeometry width={400} height={40}/>
          <MeshReflectorMaterial
            color={new THREE.Color('white')}
            resolution={1024}
            blur={[10,1]}
            depthScale={20.5}
            distortion={0}
            mixContrast={1.2}
          />
        </mesh>
    </Suspense>
  </Canvas>
  </Suspense>
  </>
  )
}

function World() {

  const toggleRef = useRef();
  const mapRef = useRef();
  const ticketRef = useRef(0);

  const [cursorState, setCState] = useState('none');
  const CursorIn = ()=>{
    setCState('crosshair');
  };

  const CursorOut = ()=>{
    setCState('pointer');
  };

  const [height, setHeight] = useState(0);
  var toggle = true;
  const resizeHeight = useCallback(() => {
    if (toggle){ 
      setHeight(100); 
      toggle = false;
    }

    else 
    {
      setHeight(0); 
      toggle = true;
    } 
    console.log(toggle);
  }, [height]);
    
  const [MediaImage, MediaButtonControl] = useState(playbutton);
  const [isPlaying, PlayPause] = useState(false);
  const [track_number, setTrack] = useState(0);
  const [tracks_played, setTracksPlayed] = useState([]);
  const audioref = useRef();

  const ForwardButton = ()=>{
    setTracksPlayed([...tracks_played, {track_number}]);
    console.log(tracks_played);
    if(track_number < radio_data.length - 1){
      setTrack(track_number + 1);
      audioref.current.play();
    }

    else{
      setTrack(0);
      audioref.current.play();
    }
  };

  const MediaButton = ()=>{
    if(MediaImage == playbutton){ 
      MediaButtonControl(pausebutton)
      PlayPause(true); 
    }
    if(MediaImage == pausebutton){ 
      MediaButtonControl(playbutton); 
      PlayPause(false); 
    }
  }

  return (
    <>
    <PlaybackContext.Provider value={{track_number, ForwardButton}}>
    <div className='mapToggle' id="homebar" ref={toggleRef} onClick={resizeHeight}></div>
    <audio ref={audioref} src="/radio/beeper/beep.wav"/>
    <div className="displayPane">
      <div className="world-map" style={{cursor: cursorState}} ref={mapRef}> 
        <WorldMap ready={isPlaying} tracknumber={track_number}/>
      </div>

      <div className="controls">
        <img src={MediaImage} onClick={MediaButton}/>
        <img src={forwardbutton} onClick={ForwardButton}/>
        <div className="songdata">
          <h3>{radio_data[track_number].artist}</h3>
          <p>{radio_data[track_number].songname}</p>
        </div>
      </div>

      <div className="xlfloat">
        <div className="xldata">
        </div>
        <img src={xlfloat}/>
      </div>

      <div className="world-page" style={{height: `${height}dvh`, WebkitFilter: `blur(${100 - height}px)`,filter: `blur(${100 - height}px)`}} ref={ticketRef}>
        <SingleTicket url1={kei}/>
        <SingleTicket url1={image1Url}/>
        <SingleTicket url1={loop}/>
        <SingleTicket url1={three}/>
        <SingleTicket url1={lite}/>
      </div>
    </div>
    </PlaybackContext.Provider>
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

  source.onended = async ()=>{
    await ForwardButton();
    await context.resume();
    console.log(context.state)
  }

  useEffect(() => {
    gain.connect(context.destination);
    return () => gain.disconnect();
  }, [gain, context]);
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
      var rota = new THREE.Quaternion(theta, 0, 0);
      var calc = circle_xy(radius, theta);
      //obj.position.set([calc.x, calc.y, 0]);
     // obj.position.set([0,0,0]);
      obj.position.set(calc.x, 0, calc.y);
      obj.scale.set(0.1 + scaling_factor,0.05,1);
      //obj.scale.set(1,0.1,1);
      //theta + state.clock.elapsedTime
      const s_const = ((theta * 1) + (2 * state.clock.elapsedTime));
      obj.rotation.set(-pi/2 , 0, (2 * pi) - theta);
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
