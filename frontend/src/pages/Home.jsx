import React from 'react'
import Header from '../components/Header'
import SpecialityMenu from '../components/SpecialityMenu'
import TopDoctors from '../components/TopDoctors'
import Subscription from '../components/Subscription'
import Banner from '../components/Banner'
import LocationBasedDoctors from '../components/LocationBasedDoctors'

const Home = () => {
  return (
    <div>
        <Header />
        <LocationBasedDoctors />
        <SpecialityMenu />
        <TopDoctors />
        <Subscription />
        <Banner />
    </div>
  )
}

export default Home