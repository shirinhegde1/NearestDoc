import React, { useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import RelatedDoctors from '../components/RelatedDoctors'
import { toast } from 'react-toastify'
import axios from 'axios'

const Appointment = () => {
    const {docId} = useParams()
    const {doctors, currencySymbol,backendUrl,token,getDoctorsData,userData} = useContext(AppContext)
    const daysOfWeek = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
    const navigate = useNavigate()
    const [docInfo, setDocInfo] = useState(null)
    const [docSlots, setDocSlots] = useState([])
    const [slotIndex, setSlotIndex] = useState(0)
    const [slotTime, setSlotTime] = useState('')
    const [paymentMethod, setPaymentMethod] = useState('card') // 'card' or 'cash'

    
    const [showCardForm, setShowCardForm] = useState(false)
    const [cardDetails, setCardDetails] = useState({
        number: '',
        name: '',
        expiry: '',
        cvv: ''
    })

    const fetchDocInfo = async() => {
        const docInfo = doctors.find(doc => doc._id === docId)
        setDocInfo(docInfo)
        console.log(docInfo)
    }

    const getAvailableSlots = async () => {
        setDocSlots([])

        let today = new Date()

        for(let i = 0; i < 7; i++){
            let currentDate = new Date(today)
            currentDate.setDate(today.getDate() + i)

            let endTime = new Date()
            endTime.setDate(today.getDate()+i)
            endTime.setHours(21,0,0,0)

            if(today.getDate() === currentDate.getDate()){
                currentDate.setHours(currentDate.getHours() > 10 ? currentDate.getHours() + 1 : 10)
                currentDate.setMinutes(currentDate.getMinutes() > 30 ? 30 : 0)
            }
            else{
                currentDate.setHours(10)
                currentDate.setMinutes(0)
            }

            let timeSlots = []

            while(currentDate < endTime){
                let formattedTime = currentDate.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})

                timeSlots.push({
                    datetime: new Date(currentDate),
                    time: formattedTime
                })

                currentDate.setMinutes(currentDate.getMinutes() + 30)
            }

            setDocSlots(prev => ([...prev, timeSlots]))
        }
    }


    const handlePaymentSelection = () => {
        if (!slotTime) {
            toast.warn("Please select a time slot first")
            return
        }
        
        if (paymentMethod === 'card') {
            // For card payment, show card form
            setShowCardForm(true)
        } else {
            // For cash on arrival, book directly
            bookAppointment()
        }
    }

    const handleCardPayment = () => {
        // Simple validation
        if (!cardDetails.number || !cardDetails.expiry || !cardDetails.cvv) {
            toast.error("Please fill all card details")
            return
        }
        
        // Process the payment and book appointment directly
        bookAppointment()
    }

    const bookAppointment = async () => {
        if (!token) {
           toast.warn("Login to book appointment")
           return navigate('/login')
        }

        try {
            const date = docSlots[slotIndex][0].datetime

            let day = date.getDate()
            let month = date.getMonth()+1
            let year = date.getFullYear()

            const slotDate = day+"_"+month+"_"+year
            
            const {data} = await axios.post(backendUrl + '/api/user/book-appointment',{docId,slotDate,slotTime,paymentMethod},{headers:{token}})
            
            if (data.success) {
                toast.success(data.message)
                getDoctorsData()
                navigate('/my-appointments')
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }
    
    const resetBooking = () => {
        setShowCardForm(false)
        setCardDetails({
            number: '',
            name: '',
            expiry: '',
            cvv: ''
        })
    }

    useEffect(() => {
        fetchDocInfo()
    },[doctors,docId])

    useEffect(() => {
        getAvailableSlots()
    },[docInfo])

    useEffect(() => {
        console.log(docSlots)        
    },[docSlots])

  return docInfo && (
    <div>
        <div className='text-center text-xl font-medium text-gray-700 my-4'>
            The doctors near you are
        </div>
        
        <div className='flex flex-col sm:flex-row gap-4'>
            <div>
                <img className='bg-[#5f6FFF] w-full sm:max-w-72 rounded-lg' src={docInfo.image} alt="" />
            </div>

            <div className='flex-1 border border-gray-400 rounded-lg p-8 py-7 bg-white mx-2 sm:mx-0 mt-[-80px] sm:mt-0'>
                <p className='flex items-center gap-2 text-2xl font-medium text-gray-900'>{docInfo.name} <img className='w-5' src={assets.verified_icon} alt="" /></p>
                <div className='flex items-center gap-2 text-sm mt-1 text-gray-600'>
                    <p>{docInfo.degree} - {docInfo.speciality}</p>
                    <button className='py-0.5 px-2 border text-xs rounded-full'>{docInfo.experience}</button>
                </div>

                <div>
                    <p className='flex items-center gap-1 text-sm font-medium text-gray-900 mt-3'>About <img src={assets.info_icon} alt="" /></p>
                    <p className='text-sm text-gray-500 max-w-[700px] mt-1'>{docInfo.about}</p>
                </div>
                <p className='text-gray-500 font-medium mt-4'>
                    Appointment fee: <span className='text-gray-600'>{currencySymbol}{docInfo.fees}</span>
                </p>
            </div>
        </div>

        <div className='sm:ml-72 sm:pl-4 mt-4 font-medium text-gray-700'>
            <p>Booking slots</p>
            <div className='flex gap-3 items-center w-full overflow-x-scroll mt-4'>
                {
                    docSlots.length && docSlots.map((item,index) => (
                        <div onClick={()=>setSlotIndex(index)} className={`text-center py-6 min-w-16 rounded-full cursor-pointer ${slotIndex === index ? 'bg-[#5f6FFF] text-white' : 'border border-gray-200'}`} key={index}>
                                <p>{item[0] && daysOfWeek[item[0].datetime.getDay()]}</p>
                                <p>{item[0] && item[0].datetime.getDate()}</p>
                        </div>
                    ))
                }
            </div>

            <div className='flex items-center gap-3 w-full overflow-x-scroll mt-4'>
                {docSlots.length && docSlots[slotIndex].map((item, index) => (
                    <p onClick={()=>setSlotTime(item.time)} key={index} className={`text-sm font-light flex-shrink-0 px-5 py-2 rounded-full cursor-pointer ${item.time === slotTime ? 'bg-[#5f6FFF] text-white' : 'text-gray-400 border border-gray-3000'}`}>
                        {item.time.toLowerCase()}
                    </p>
                ))}
            </div>
            
            {/* Payment Options */}
            {slotTime && !showCardForm && (
                <div className='mt-6'>
                    <p className='font-medium mb-3'>Select Payment Method</p>
                    <div className='flex gap-4 mb-4'>
                        <div 
                            onClick={() => setPaymentMethod('card')}
                            className={`flex items-center gap-2 border rounded-lg p-3 cursor-pointer ${paymentMethod === 'card' ? 'border-[#5f6FFF] bg-blue-50' : 'border-gray-300'}`}
                        >
                            <div className={`w-4 h-4 rounded-full border ${paymentMethod === 'card' ? 'bg-[#5f6FFF] border-[#5f6FFF]' : 'border-gray-400'}`}></div>
                            <span>Card Payment</span>
                        </div>
                        <div 
                            onClick={() => setPaymentMethod('cash')}
                            className={`flex items-center gap-2 border rounded-lg p-3 cursor-pointer ${paymentMethod === 'cash' ? 'border-[#5f6FFF] bg-blue-50' : 'border-gray-300'}`}
                        >
                            <div className={`w-4 h-4 rounded-full border ${paymentMethod === 'cash' ? 'bg-[#5f6FFF] border-[#5f6FFF]' : 'border-gray-400'}`}></div>
                            <span>Cash on Arrival</span>
                        </div>
                    </div>
                    
                    {/* Book Appointment Button */}
                    <button 
                        onClick={handlePaymentSelection}
                        className='bg-[#5f6FFF] text-white text-sm font-light px-14 py-3 rounded-full my-6'
                    >
                        {paymentMethod === 'card' ? 'Proceed to Payment' : 'Book with Cash on Arrival'}
                    </button>
                </div>
            )}
            
            {/* Card Payment Form - Modern Payment Checkout */}
            {showCardForm && (
                <div className='mt-6 bg-white rounded-xl shadow-lg overflow-hidden'>
                    <div className='payment-container flex flex-col md:flex-row'>
                        <div className='left-section flex-1 p-6'>
                            <div className='header text-center mb-6'>
                                <div className='logo text-2xl font-bold text-blue-700 mb-2'>Payment Gateway</div>
                                <div className='timer text-gray-800 text-lg font-bold'>Time remaining: 
                                <div className='timer-boxes flex justify-center gap-1 mt-2'>
                                    <div className='timer-box w-8 h-8 bg-black text-white rounded text-center flex items-center justify-center font-mono'>
                                        <span id='timer-min-1'>0</span>
                                    </div>
                                    <div className='timer-box w-8 h-8 bg-black text-white rounded text-center flex items-center justify-center font-mono'>
                                        <span id='timer-min-2'>3</span>
                                    </div>
                                    <div className='text-xl'>:</div>
                                    <div className='timer-box w-8 h-8 bg-black text-white rounded text-center flex items-center justify-center font-mono'>
                                        <span id='timer-sec-1'>0</span>
                                    </div>
                                    <div className='timer-box w-8 h-8 bg-black text-white rounded text-center flex items-center justify-center font-mono'>
                                        <span id='timer-sec-2'>0</span>
                                    </div>
                                </div>
                                </div>
                            </div>
                            
                            <form id='payment-form'>
                                <div className='form-group mb-5'>
                                    <label htmlFor='card-name' className='block text-sm font-medium text-gray-700 mb-2'>Cardholder Name</label>
                                    <input 
                                        type='text' 
                                        id='card-name'
                                        className='input-field w-full p-3 border-2 border-gray-200 rounded-lg'
                                        placeholder='Enter cardholder name'
                                        value={userData && userData.email ? userData.email.split('@')[0].toUpperCase() : ''}
                                        readOnly
                                    />
                                </div>
                                
                                <div className='form-group mb-5'>
                                    <label htmlFor='card-number' className='block text-sm font-medium text-gray-700 mb-2'>Card Number</label>
                                    <input 
                                        type='text' 
                                        id='card-number'
                                        className='input-field w-full p-3 border-2 border-gray-200 rounded-lg font-mono text-lg'
                                        placeholder='XXXX XXXX XXXX XXXX'
                                        maxLength='19'
                                        value={cardDetails.number}
                                        onChange={(e) => {
                                            let value = e.target.value.replace(/\D/g, '');
                                            if (value.length > 16) value = value.substring(0, 16);
                                            
                                            let formattedValue = '';
                                            for (let i = 0; i < value.length; i++) {
                                                if (i > 0 && i % 4 === 0) formattedValue += ' ';
                                                formattedValue += value[i];
                                            }
                                            
                                            setCardDetails({...cardDetails, number: formattedValue});
                                        }}
                                    />
                                </div>
                                
                                <div className='grid grid-cols-2 gap-4 mb-5'>
                                    <div className='form-group'>
                                        <label htmlFor='expiry' className='block text-sm font-medium text-gray-700 mb-2'>Expiry Date</label>
                                        <input 
                                            type='text' 
                                            id='expiry'
                                            className='input-field w-full p-3 border-2 border-gray-200 rounded-lg'
                                            placeholder='MM / YY'
                                            maxLength='5'
                                            value={cardDetails.expiry}
                                            onChange={(e) => {
                                                let value = e.target.value.replace(/[^\d/]/g, '');
                                                
                                                // Allow manual typing with slash
                                                if (value.length >= 3 && value.charAt(2) !== '/') {
                                                    value = value.substring(0, 2) + ' / ' + value.substring(2);
                                                }
                                                
                                                // Format as MM / YY
                                                if (value.length > 5) value = value.substring(0, 5);
                                                
                                                setCardDetails({...cardDetails, expiry: value});
                                            }}
                                        />
                                    </div>
                                    
                                    <div className='form-group'>
                                        <label htmlFor='cvv' className='block text-sm font-medium text-gray-700 mb-2'>CVV</label>
                                        <input 
                                            type='password' 
                                            id='cvv'
                                            className='input-field w-full p-3 border-2 border-gray-200 rounded-lg'
                                            placeholder='XXX'
                                            maxLength='3'
                                            value={cardDetails.cvv}
                                            onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value.replace(/\D/g, '').substring(0, 3)})}
                                        />
                                    </div>
                                </div>
                                
                                <button 
                                    type='button'
                                    onClick={bookAppointment}
                                    className='pay-button w-full py-3 bg-green-600 text-white rounded-lg text-lg font-semibold hover:bg-green-700 transition-all duration-300'
                                >
                                    Pay {currencySymbol}{(docInfo?.fees * 1.05).toFixed(2)}
                                </button>
                            </form>
                        </div>
                        
                        <div className='right-section flex-1 p-6 bg-gray-50'>
                            <div className='card-preview bg-gradient-to-br from-blue-700 to-blue-500 rounded-xl p-6 text-white mb-6 relative overflow-hidden'>
                                <div className='card-chip w-12 h-10 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-lg mb-6'></div>
                                <div className='card-number text-2xl font-mono mb-6'>
                                    **** **** **** {cardDetails.number && cardDetails.number.length >= 16 ? cardDetails.number.substring(15) : '1234'}
                                </div>
                                <div className='card-details flex justify-between'>
                                    <div className='card-holder text-sm'>{userData && userData.email ? userData.email.split('@')[0].toUpperCase() : 'JOHN DOE'}</div>
                                    <div className='card-expiry text-sm'>{cardDetails.expiry || '12/27'}</div>
                                </div>
                                <div className='mastercard-logo text-xl font-bold absolute right-5 top-5 opacity-80'>Mastercard</div>
                            </div>
                            
                            <div className='order-summary bg-white rounded-xl p-6 shadow-sm'>
                                <div className='order-item flex justify-between py-2 border-b border-gray-100'>
                                    <span className='order-label text-gray-500'>Company</span>
                                    <span className='order-value font-medium'>NearestDoc</span>
                                </div>
                                <div className='order-item flex justify-between py-2 border-b border-gray-100'>
                                    <span className='order-label text-gray-500'>Order #</span>
                                    <span className='order-value font-medium'>ORD-{docId?.substring(0, 8).toUpperCase()}</span>
                                </div>
                                <div className='order-item flex justify-between py-2 border-b border-gray-100'>
                                    <span className='order-label text-gray-500'>Doctor</span>
                                    <span className='order-value font-medium'>{docInfo?.name}</span>
                                </div>
                                <div className='order-item flex justify-between py-2 border-b border-gray-100'>
                                    <span className='order-label text-gray-500'>Appointment Fee</span>
                                    <span className='order-value font-medium'>{currencySymbol}{docInfo?.fees}</span>
                                </div>
                                <div className='order-item flex justify-between py-2 border-b border-gray-100'>
                                    <span className='order-label text-gray-500'>GST (5%)</span>
                                    <span className='order-value font-medium'>{currencySymbol}{(docInfo?.fees * 0.05).toFixed(2)}</span>
                                </div>
                                <div className='total-amount flex justify-between py-3 font-bold text-lg text-blue-700 border-t-2 border-gray-200 mt-2'>
                                    <span>Total:</span>
                                    <span>{currencySymbol}{(docInfo?.fees * 1.05).toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {!slotTime && (
                <button className='bg-gray-300 text-white text-sm font-light px-14 py-3 rounded-full my-6 cursor-not-allowed'>
                    Select a time slot to book
                </button>
            )}
        </div>
        <RelatedDoctors docId={docId} speciality={docInfo.speciality} />
    </div>
  )
}

export default Appointment