import mongoose from 'mongoose';
import dotenv from 'dotenv';
import doctorModel from '../models/doctorModel.js';

dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect(`${process.env.MONGO_URI}`);
        console.log("Database Connected");
    } catch (error) {
        console.error("Database connection error:", error);
        process.exit(1);
    }
};

// Function to verify Yelahanka doctors
const verifyYelahankaDoctors = async () => {
    try {
        await connectDB();
        
        // Count doctors with Yelahanka in their address
        const yelahankaDoctorsCount = await doctorModel.countDocuments({
            "address.line2": { $regex: /Yelahanka/i }
        });
        
        console.log(`Total doctors from Yelahanka in database: ${yelahankaDoctorsCount}`);
        
        // Get first 5 doctors from Yelahanka to verify
        const sampleDoctors = await doctorModel.find({
            "address.line2": { $regex: /Yelahanka/i }
        }).limit(5);
        
        console.log('\nSample of Yelahanka doctors:');
        sampleDoctors.forEach((doctor, index) => {
            console.log(`${index + 1}. Name: ${doctor.name}, Speciality: ${doctor.speciality}, Address: ${doctor.address.line1}, ${doctor.address.line2}`);
        });
        
        // Close the connection
        await mongoose.connection.close();
    } catch (error) {
        console.error('Error verifying doctors:', error);
        process.exit(1);
    }
};

// Run the verification script
verifyYelahankaDoctors();