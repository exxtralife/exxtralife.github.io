import React from "react";
import "./Cloud.css"
import kei from "../../assets/posters/kei/cloud/final.png"
import { Link } from "react-router-dom";



export function Wind()
{
    const random_pos = () => 
    {
        return {x : 10 + (Math.random() * window.innerWidth)/4, y :10 + (Math.random() * window.innerHeight)/4 }
    }
    return(
    <>
        <div className="cent-image">

            <Link to="/">
                <img src = {kei}></img>
            </Link>
        </div>
    </>
    )
    
}

export default Wind;
