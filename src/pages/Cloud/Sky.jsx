import React from "react";
import "./Cloud.css"
import kei from "../../assets/posters/kei/cloud/newbg.png"
import { Link } from "react-router-dom";



export function Sky()
{
    const random_pos = () => 
    {
        return {x : (Math.random() * window.innerWidth) - (window.innerWidth/4), y :(Math.random() * window.innerHeight) - (window.innerHeight/4) }
    }
    return(
    <>


        <div className="cent-image">

            <Link to="/wind">
                <img src = {kei}></img>
            </Link>
        </div>
    </>
    )
    
}

export default Sky;
