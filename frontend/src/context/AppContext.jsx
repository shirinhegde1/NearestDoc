import { createContext, useEffect, useState } from "react";
import axios from 'axios'
import { toast } from "react-toastify";
export const AppContext = createContext()

const AppContextProvider = (props) => {
    const currencySymbol = '₹'
    const backendUrl = import.meta.env.VITE_BACKEND_URL
    const [doctors,setDoctors] = useState([])
    const [token,setToken] = useState(localStorage.getItem('token') ? localStorage.getItem('token') : false)
    const [userData,setUserData] = useState(false)
   
    const getDoctorsData = async ()=>{
        try {
            const {data} = await axios.get(backendUrl +'/api/doctor/list')
            if (data.success) {
                setDoctors(data.doctors)
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }

    const clearInvalidToken = (message) => {
        if (!message) return false;
        const lower = message.toLowerCase();
        if (
            lower.includes('invalid signature') ||
            lower.includes('jwt') ||
            lower.includes('not authorized') ||
            lower.includes('token')
        ) {
            localStorage.removeItem('token');
            setToken(false);
            setUserData(false);
            return true;
        }
        return false;
    };

    const loadUserProfileData = async()=>{
        try {
            const {data}=await axios.get(backendUrl+'/api/user/get-profile',{headers:{token}})
            if (data.success) {
                setUserData(data.userData)
            }else{
                if (!clearInvalidToken(data.message)) {
                    toast.error(data.message)
                }
            }
        } catch (error) {
            console.log(error)
            if (error?.response?.status === 401 || clearInvalidToken(error?.response?.data?.message || error.message)) {
                localStorage.removeItem('token')
                setToken(false)
                setUserData(false)
            } else {
                toast.error(error.message)
            }
        }
    }

    const value = {
        doctors,getDoctorsData,
        currencySymbol,
        token,
        setToken,      
        backendUrl,
        userData,
        setUserData,
        loadUserProfileData
    }


    useEffect(()=>{
        getDoctorsData()
    },[])

    useEffect(()=>{
        if (token) {
            loadUserProfileData()
        }else{
            setUserData(false)
        }
    },[token])
    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )
}
export default AppContextProvider