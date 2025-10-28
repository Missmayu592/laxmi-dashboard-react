import React from 'react'
import { RiSparkling2Line } from 'react-icons/ri';
import Typewriter from 'typewriter-effect'

const Descriptive = ({ width, content, marginBottom, autoStart, fontWeight, id, showIcon, fontSize }) => {
    return (
        <div style={{ width, paddingLeft: '10px', fontSize: fontSize ? fontSize : '10pt', marginBottom: marginBottom ?? '8px', fontWeight: fontWeight || "normal", display: 'flex', justifyContent: 'flex-start' }} id={id}>
            {showIcon && <span><RiSparkling2Line size={14} />&nbsp;</span>}
            {content}
        </div>
    )
}

export default Descriptive
