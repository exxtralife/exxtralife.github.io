import { Link } from "react-router-dom";
import { suspend } from "suspend-react"
import * as THREE from 'three';
import { useState, Suspense, useCallback, useEffect } from 'react';
import { useRef } from "react";
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { MeshReflectorMaterial, useGLTF, Environment, OrbitControls, Html, Box, Instance, useProgress} from '@react-three/drei'
import radio_data from '../../assets/radio/radio.json'
import testsong from '../../assets/radio/songs/drums.mp3'
import demosong from '../../assets/radio/songs/dere.m4a'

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

function radio_path(filename){
  var basepath = '../../assets/radio/songs/' + filename + '.mp3';
  console.log(basepath);
  return basepath;
}

function WorldMapModel({onPointerMove, onPointerEnter, onPointerLeave}){
  const groupRef = useRef();
    const { scene, materials } = useGLTF('../../../public/models/cities/london/mec.glb');
    return (
      <>
        <primitive onPointerEnter={(e)=>onPointerEnter()} onPointerLeave={(e)=>onPointerLeave(e)} onPointerMove={(e) => onPointerMove(e)} scale={[0.2, 0.2, 0.2]} position={[0, -0.23, 0]} rotation={[0, -2.4, 0]} ref={groupRef} object={scene} /> 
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



function Node({position, colour, type}){
  var children = [];
  return(
    <>
    <mesh position={position} rotation={[-Math.PI/2,0,0]} scale={0.2}>
      <planeGeometry width={20} height={20}/>
      <meshBasicMaterial
          color={new THREE.Color('red')}
        />
    </mesh>

    <mesh position={[position[0], position[1]+ 0.005, position[2]]} rotation={[-Math.PI/2,0,0]} scale={0.14}>
      <planeGeometry width={20} height={20}/>
      <meshBasicMaterial
          color={new THREE.Color('white')}
        />
    </mesh>
    <pointLight
        position={position}
        color={colour}
        intensity={5.4}
        distance={42}
        decay={1.5}
      />
    </>
  )
} 

function LoadingScreen(){
  const { active, progress, errors, item, loaded, total } = useProgress();
  
  return(
    <div className="loadingScreen">
      <div className="loadingBar">{progress}</div>
    </div>
  );
}

function WorldMap({ready, onPointerMove, onPointerEnter, onPointerLeave}){
  
  const [deltaPos, setDeltaPos] = useState([0,0,0]);
  const [pointerPos, setPointer] = useState([0,0,0]);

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

  return(
  <>
  <Suspense fallback={<LoadingScreen/>}>
  <Canvas camera={{fov: 55}}>
    <Suspense fallback={null}>

    {ready && <Track url={demosong}/>}
      <SpatialCursor position={pointerPos} colour={0xFF006B}/>
      <WorldMapModel onPointerMove={handle3DPointer} onPointerEnter={enter3DPointer} onPointerLeave={exit3DPointer}/>
      <Node position={[0,0.09,0]} color={0xFF006B}/>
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

  const [cursorState, setCState] = useState('pointer');
  const CursorIn = ()=>{
    setCState('none');
  };

  const CursorOut = ()=>{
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
    
  const [songdata, setSongData] = useState({artist: "start radio", songname: "exxtralife.net"});
  const [MediaImage, MediaButtonControl] = useState(playbutton);
  const [isPlaying, PlayPause] = useState(false);
  //var r_data = JSON.parse(radio_data);

  const MediaButton = ()=>{
    if(MediaImage == playbutton){ 
      MediaButtonControl(pausebutton)
      console.log(radio_data);
      setSongData(radio_data[0])
      PlayPause(true); 
    }
    if(MediaImage == pausebutton){ 
      MediaButtonControl(playbutton); 
      PlayPause(false); 
    }
  }

  return (
    <>
    <audio src={radio_data[3].src}/>
    <div className='mapToggle' id="homebar" ref={toggleRef} onClick={resizeHeight}></div>
    <div className="displayPane">
      <div className="world-map" style={{cursor: cursorState}} ref={mapRef}> 
        <WorldMap ready={isPlaying} onPointerEnter={CursorIn} onPointerLeave={CursorOut}/>
      </div>

      <div className="controls">
        <img src={MediaImage} onClick={MediaButton}/>
        <img src={forwardbutton} onClick={MediaButton}/>
        <div className="songdata">
          <h3>{songdata.artist}</h3>
          <p>{songdata.songname}</p>
        </div>
      </div>

      <div className="xlfloat">
        <div className="xldata">
        </div>
        <img src={xlfloat}/>
      </div>

      <div className="world-page" style={{height: `${height}dvh`, WebkitFilter: `blur(${100 - height}px)`, WebkitFilter: `blur(${100 - height}px)`,filter: `blur(${100 - height}px)`}} ref={ticketRef}>
        <SingleTicket url1={kei}/>
        <SingleTicket url1={image1Url}/>
        <SingleTicket url1={loop}/>
        <SingleTicket url1={three}/>
        <SingleTicket url1={lite}/>
      </div>
    </div>
    </>
  );
}

function Track({url, radius = 3, obj = new THREE.Object3D() })
{
  const ref = useRef();

  const circle_xy = (r, theta) => {
    var x = r * Math.cos(theta);
    var y = r * Math.sin(theta);
    return { x, y};
  };
  var {gain, context, update, data, source} = suspend(
    () => createAudio(url),
    [url],
  );

  useEffect(() => {
    source.onended = (event) => {

      const a_data = suspend(
        () => createAudio(url),
        [url],
      );

      gain = a_data.gain;
      context = a_data.context;
      update = a_data.update;
      data = a_data.data;
      source = a_data.source;
      gain.connect(context.destination);
      return () => gain.disconnect();

    };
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
  const res = await fetch(radio_data[1].src);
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

  const update = ()=>{
    analyser.getByteFrequencyData(data);
    return(data.avg = data.reduce(
      (prev, cur) => prev + cur / data.length, 0
    ));
  };
  return{ context, source, gain, data, update}
}

export default World;
