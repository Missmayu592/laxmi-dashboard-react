import React from "react";
import ReactModal from "react-modal";
import PropTypes from "prop-types";
import Styles from './Success.module.css';
import { FaRegSmile } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import Lottie from "lottie-react";
import success from "../../../assets/lotties/success.json";


const Success = ({ isOpen, setIsOpen, message, handleOnOk, handleOnCancel }) => {
    const style = {
        width: "25%",
        height: "103px",
        margin: "10px auto",
    };

    return (
        <ReactModal
            isOpen={isOpen}
            contentLabel="Minimal Modal Example"
            className="LoaderModal"
            ariaHideApp={false}
            overlayClassName={"Overlay"}
            shouldCloseOnOverlayClick={false}
        >
            <div className={Styles["modal-main-container"]}>
                <div className={Styles["header-container"]}>
                    <div className={Styles["smiley-container"]}>
                        <p>Successful</p>
                    </div>
                    <button data-testid="close-icon" className={Styles["close-container"]} onClick={handleOnCancel}>
                        <IoClose fill='black' />
                    </button>
                </div>
                <div className={Styles["content-message-container"]}>
                    <Lottie
                        data-testid="loader"
                        animationData={success}
                        style={style}
                    />
                    <p className={Styles["message"]}>{message}</p>
                </div>
                <div className={Styles["ok-close-btn-container"]}>
                    <button id="ok-btn" className="ok-btn" onClick={handleOnOk}>OK</button>
                </div>
            </div>
        </ReactModal>
    );
};

Success.propTypes = {
    isOpen: PropTypes.bool,
    setIsOpen: PropTypes.func,
    message: PropTypes.string,
    handleOnOk: PropTypes.func,
    handleOnCancel: PropTypes.func

}
export default Success;
