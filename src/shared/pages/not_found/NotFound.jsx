import React from 'react'
import Lottie from 'lottie-react'
import not_found from "../../../assets/lotties/not-found.json"
import { IoArrowBack } from "react-icons/io5";
import { useNavigate } from 'react-router-dom';
const NotFound = () => {
    const navigate = useNavigate()
    const styles = {
        containerStyle: {
            width: "100vw",
            height: "100vh",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            justifycontent: "center",
            alignItems: "center"
        },
        lottieStyles: {
            width: "55%",
            margin: "0 auto",
        }
    }
    const handleBack = () => {
        navigate('/')
    }
    return (
        <div style={styles.containerStyle} >
            <Lottie animationData={not_found} style={styles.lottieStyles} data-testid="not_found" />
            <button
                data-testid="back_icon"
                style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "5px 20px", borderRadius: "4px", border: "none", backgroundColor: "#4FFC91" }}
                onClick={handleBack}
            > <IoArrowBack /> &nbsp; &nbsp;Back</button>
        </div>
    )
}

export default NotFound
