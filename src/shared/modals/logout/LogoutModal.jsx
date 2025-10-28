import React from "react";
import ReactModal from "react-modal";
import PropTypes from "prop-types";
import Styles from '../fail/Fail.module.css';
import { IoClose } from "react-icons/io5";
import Lottie from "lottie-react";
import moadalQuestion from '../../../assets/images/modalquestion.svg'
import logoutPopup_icon from '../../../assets/svgs/logoutPopup-icon.svg'
import logoutLooty from "../../../assets/lotties/logoutLotty.json";
import { PiPowerFill } from "react-icons/pi";

const LogoutModal = ({ isOpen, setIsOpen, message, handleOnOk, handleOnCancel }) => {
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
                    {/* <Lottie
                        data-testid="loader"
                        animationData={logoutLooty}
                        style={style}
                    /> */}
                    {/* <img src={logoutPopup_icon} alt="" /> */}
                    <span style={{ marginTop: "5px" }}>
                        <PiPowerFill size={50} color="red" />
                    </span>
                    <p style={{ fontWeight: 'bold', marginTop: "10px" }}>Log Out</p>
                    <p className={Styles["message"]}>{message}</p>
                    <p className={Styles['logoutModal-submessage']}>Your AI assistant will be here when you return.</p>
                </div>
                <div className={Styles["ok-close-btn-container-logout"]}>
                    <button className={Styles['logoutNo']} onClick={handleOnOk}>Logout</button>
                    <button className={Styles['logoutYes']} onClick={handleOnCancel}>Cancel</button>
                </div>
            </div>
        </ReactModal>
    );
};

LogoutModal.propTypes = {
    isOpen: PropTypes.bool,
    setIsOpen: PropTypes.func,
    message: PropTypes.string,
    handleOnOk: PropTypes.func,
    handleOnCancel: PropTypes.func
}
export default LogoutModal;
