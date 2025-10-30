import React, { useContext, useState } from 'react'
import Styles from "./Header.module.css"
import { FaChevronDown } from 'react-icons/fa'
import { IoMdLogOut } from 'react-icons/io'
import profile_image from "./../../../assets/images/profile_picture.avif"
import { useLocation, useNavigate } from 'react-router-dom'
import useTheme from '../../hooks/use_theme/useTheme'
import rnt_logo from "./../../../assets/svgs/RntLogo.svg"
import abfl_logo from "./../../../assets/images/abfl-icon.png"
import { contextData } from '../../../contexts/MainContext'
import { fetchApi } from '../../services/http/HttpMethod'
import { url } from '../../../environments/api_urls'
import { actBody } from '../../constants/activityBody'
import { decryptData } from '../../Encryptions/EncryptDecrypt'
import moment from 'moment';

const Header = () => {
  const { theme, toggleTheme } = useTheme();
  const { setAnalyzedata, setAnswers } = useContext(contextData)
  const navigate = useNavigate()
  const [logout, setLogout] = useState(false);

  const handleLogout = async () => {
    // fetchApi("POST", url.logs.logActivity, false, { ...actBody, emp_id: sessionStorage.getItem("user_id"), activity_type: `Logged out.`, activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss') })
    setAnalyzedata({
      analyzeTab1: [],
      analyzeTab2: [],
      analyzeTab3: []
    });
    setAnswers({
      answerTab1: [],
      answerTab2: [],
      answerTab3: []
    });
    sessionStorage.clear();
    navigate('/');
  };


  const location = useLocation();


  const moduleNames = {
    '/main/prompt/loan-performance': 'Loan Performance',
    '/main/Analyze/loan-performance': 'Loan Performance',
    '/main/Queries/loan-performance': 'Loan Performance',
    '/main/prompt/customer-service': 'Customer Service',
    '/main/Analyze/customer-service': 'Customer Service',
    '/main/Queries/customer-service': 'Customer Service',
    '/main/prompt/bank-reconciliation': 'Bank Reconciliation',
    '/main/Analyze/bank-reconciliation': 'Bank Reconciliation',
    '/main/Queries/bank-reconciliation': 'Bank Reconciliation',
  };

  const currentModuleName = moduleNames[location?.pathname] || "Dashboard";
  const user_name = sessionStorage.getItem('user_name')
  const role = JSON.parse(sessionStorage.getItem('role'));
  const decryptedRole = decryptData(role?.ciphertext, role?.iv)

  return (
    <div className={Styles['main-container']}>
      <div className={Styles["inner-container"]}>
        <div className={Styles["logo"]}>
          <img src={abfl_logo} alt="logo" />
          <span className={Styles["seperator"]}></span>
          <img src={rnt_logo} alt="logo" />
        </div>
        <div className={Styles["main-heading"]}>
          {`Intelligent Assistant - ${currentModuleName}`}
        </div>
        <div className={Styles["profile-and-theme-container"]}>
          <div className={Styles["profile-container"]}>
            <div className={Styles["profile-picture"]}>
              <img src={profile_image} alt="profile" />
            </div>
            <div className={Styles["profile-name-role"]}>
              <p className={Styles['profile-name']}>{user_name || 'User'}</p>
              <p className={Styles['role']}>{decryptedRole || 'Role'}</p>
            </div>
            <button className={Styles["open-logout"]} data-testid="open-logout" onClick={() => setLogout(!logout)}>
              <FaChevronDown />
            </button>
            {
              logout &&
              <div className={Styles["logout-container"]} data-testid="logout-container" onBlur={() => setLogout(false)}>
              <button onClick={handleLogout} data-testid="logout-btn">
                  <span>Logout</span>
                  <IoMdLogOut fill='black' />
                </button>
              </div>
            }
            {/* <button onClick={toggleTheme} className={Styles['theme-btn']}>
              {
                theme === 'dark' ? <MdLightMode fill='white' /> : <MdOutlineDarkMode fill='black' />
              }
            </button> */}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Header
