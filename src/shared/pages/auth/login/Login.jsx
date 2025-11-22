import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";
import Loader from "../../../components/loader/Loader";
import Styles from "./Login.module.css";

import { fetchApi } from "../../../services/http/HttpMethod";
import { url } from "../../../../environments/api_urls";
import Fail from "../../../modals/fail/Fail";
import LaxmiLogo from "../../../../assets/svgs/LaxmiLogo.png";
import landingPage_image from "../../../../assets/svgs/loginpage-image.png";

const Login = () => {
  const [loading, setLoading] = useState(false);
  const [userDetails, setUserDetails] = useState({
    username: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [userId, setUserId] = useState();
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState({
    username: "",
    password: "",
  });
  const [openModal, setOpenModal] = useState({
    success: false,
    successBackToSamePage: false,
    fail: false,
    message: "",
    data: null,
  });

  const toggleShowPassword = () => setShowPassword(!showPassword);

  const navigate = useNavigate();

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  const handleValidate = (field, value) => {
    let error = "";
    switch (field) {
      case "username":
        if (!value) {
          error = "User name is required";
        }
        break;
      case "password":
        if (!value) {
          error = "Password is required";
        }
        break;
      default:
        error = "";
        break;
    }
    setErrorMessage((prevErrors) => ({ ...prevErrors, [field]: error }));
    return error;
  };

  const handleChange = (field, e) => {
    handleValidate(field, e.target.value);
    setUserDetails({ ...userDetails, [field]: e.target.value });
  };
  const handleLogin = async () => {
    const userError = handleValidate("username", userDetails.username);
    const passError = handleValidate("password", userDetails.password);
    const errors = [];
    errors.push(userError, passError);
    setLoading(true)
    const isValid = errors.some((item) => !item);
    try {
      const bodyToSend = {
        username: userDetails.username,
        password: userDetails.password,
      };
      setLoading(true)
      const response = await fetchApi(
        "POST",
        url.auth.login,
        false,
        bodyToSend
      );
      
      if (!response?.message) {
        setLoading(false)
        setOpenModal({ ...openModal, fail: true, message: "Failed to login." });

        // fetchApi("POST", url.logs.logActivity, false, { ...actBody, emp_id: userDetails.username, activity_type: "Login Failed.", activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss') })
      } else {
        setLoading(false);
        sessionStorage.setItem("userId", response.user.id);
        sessionStorage.setItem("userName", response.user.username);
        sessionStorage.setItem("firstName", response.user.first_name);
        sessionStorage.setItem("lastName", response.user.last_name);
        navigate("/landing-page");
      }
      setLoading(false);
    } catch (error) {
      setOpenModal({
        ...openModal,
        fail: true,
        message: " Failed to login.",
      });
      setLoading(false);
      // fetchApi("POST", url.logs.logActivity, false, { ...actBody, emp_id: userDetails.username, activity_type: `Login Failed:${error}`, activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss') })
    }
  };
  const handleCloseAfterSuccess = () => {
    setOpenModal({ ...openModal, success: false, message: "", fail: false });
  };

  return (
    <section className={Styles["loginWrapper"]}>
      {/* <div className={Styles['mobilebg']}>

            </div> */}
      <div className={Styles["loginPageWrapper"]}>
        <div>
          <img
            src={landingPage_image}
            alt=""
            className={Styles["loginPage_image"]}
          />
        </div>
        <div className={`${Styles["formArea"]} ${Styles["loginFormSection"]}`}>
          <div className={Styles["logo"]}>
            {/* <img src={Logo} alt="Logo" data-testid="genaiImg" className={Styles['login-abfl-Logo']}/>
                        <img src={verticalLine} alt="verticalLine" className={Styles['login-VerticalLine']}/> */}
            <img
              src={LaxmiLogo}
              alt="LaxmiLogo"
              data-testid="genaiImg1"
              className={Styles["login-rntLogo"]}
            />
            <div className={Styles["company-title"]}>
              LAXMI ORGANIC INDUSTRIES LTD
            </div>
          </div>

          <div className={Styles["login-text"]}>
            <p className={Styles["login-text-one"]}>Login</p>
            <p className={Styles["login-text-two"]}>
              To explore insights, automation and smart features.
            </p>
          </div>

          <h1 className={Styles["mobilelogin-message"]}>
            Welcome to <br /> Intelligent Assistant <br />
            <br />
          </h1>
          <div className={Styles["formContent"]}>
            <div className={Styles["loginField"]}>
              <div className="label-container">
                <span className={Styles["login-input-label"]}>Email ID</span>
                {errorMessage.username && (
                  <span style={{ color: "red" }}>*</span>
                )}
              </div>
              <input
                data-testid="usernameId"
                type="text"
                placeholder="Enter register E-mail ID"
                onChange={(e) => handleChange("username", e)}
                onKeyUp={handleKeyPress}
                className={Styles["login-input"]}
              />
              <input
                type="text"
                style={{ display: "none" }}
                placeholder="Some unknown field"
                onChange={(e) => handleValidate("r", e)}
              />
              {errorMessage.username ? (
                <div className={Styles["error"]}>{errorMessage.username}</div>
              ) : (
                <div className={Styles["error"]}>&nbsp;</div>
              )}
            </div>
            <div
              className={Styles["loginField"]}
              style={{ position: "relative" }}
            >
              <div className="label-container">
                <span className={Styles["login-input-label"]}>Password</span>
                {errorMessage.password && (
                  <span style={{ color: "red" }}>*</span>
                )}
              </div>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                data-testid="password"
                onChange={(e) => handleChange("password", e)}
                onKeyUp={handleKeyPress}
              />
              <span
                data-testid="eye"
                className={Styles["show-password"]}
                onClick={toggleShowPassword}
              >
                {showPassword ? <FaRegEye /> : <FaRegEyeSlash />}
              </span>
              {errorMessage.password ? (
                <div className={Styles["error"]}>{errorMessage.password}</div>
              ) : (
                <div className={Styles["error"]}>&nbsp;</div>
              )}
            </div>
            <div className={Styles["loginBtn"]}>
              <button
                type="submit"
                data-testid="handleLogin"
                onClick={handleLogin}
              >
                Log in
              </button>
            </div>
          </div>
        </div>
      </div>
      <Loader loading={loading} setLoading={setLoading} />
      <Fail
        isOpen={openModal.fail}
        setIsOpen={setOpenModal}
        handleOnOk={handleCloseAfterSuccess}
        message={openModal.message}
        handleOnCancel={handleCloseAfterSuccess}
      />
    </section>
  );
};

export default Login;
