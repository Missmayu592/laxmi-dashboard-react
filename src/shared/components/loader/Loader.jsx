import React from "react";
import loader_light from "../../../assets/lotties/ABFL_Loader";

import ReactModal from "react-modal";
import Lottie from "lottie-react";
import PropTypes from "prop-types";
const Loader = ({ loading }) => {
    const style = {
        width: "10vw",
        margin: "0 auto",
        zIndex: "11111",
    };
    return (
        // <ReactModal
        //     isOpen={loading}
        //     contentLabel="Minimal Modal Example"
        //     className="LoaderModal"
        //     ariaHideApp={false}
        //     overlayClassName={"Overlay"}
        //     shouldCloseOnOverlayClick={false}
        // >
        //     <Lottie
        //         data-testid="loader"
        //         animationData={loader_light}
        //         style={style}
        //     />
        // </ReactModal>
        <ReactModal
            isOpen={loading}
            contentLabel="Minimal Modal Example"
            className="LoaderModal"
            ariaHideApp={false}
            overlayClassName={"Overlay"}
            shouldCloseOnOverlayClick={false}
        >
            <Lottie
                data-testid="loader"
                animationData={loader_light}
                style={style}
            />
        </ReactModal>
    );
};

Loader.propTypes = {
    loading: PropTypes.bool
}
export default Loader;
