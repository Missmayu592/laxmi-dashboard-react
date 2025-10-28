import React from "react";
import ReactModal from "react-modal";
import PropTypes from "prop-types";
import Styles from './Fail.module.css';
import { IoClose } from "react-icons/io5";
import Lottie from "lottie-react";
import fail from "../../../assets/lotties/fail.json";


const Fail = ({ isOpen, setIsOpen, message, handleOnOk, handleOnCancel }) => {
    const style = {
        width: "25%",
        height: "80px",
        margin: "10px auto 5px auto",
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
                    <button className={Styles["close-container"]} data-testid="closecontainer" onClick={handleOnCancel}>
                        <IoClose fill='#777777' />
                    </button>
                </div>
                <div className={Styles["content-message-container"]}>
                    <Lottie
                        data-testid="loader"
                        animationData={fail}
                        style={style}
                    />
                    <p className={Styles["message"]}>{message}</p>
                </div>
                <div className={Styles["ok-close-btn-container"]}>
                    <button onClick={handleOnOk}>OK</button>
                </div>
            </div>
        </ReactModal>
    );
};

Fail.propTypes = {
    isOpen: PropTypes.bool,
    setIsOpen: PropTypes.func,
    message: PropTypes.string,
    handleOnOk: PropTypes.func,
    handleOnCancel: PropTypes.func
}
export default Fail;
