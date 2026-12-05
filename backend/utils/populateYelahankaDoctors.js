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

// Function to generate random doctors from Yelahanka
const generateYelahankaDoctors = (count) => {
    const firstNames = [
        'Raj', 'Kumar', 'Suresh', 'Vijay', 'Amit', 'Ravi', 'Sandeep', 'Prakash', 
        'Manoj', 'Rahul', 'Arun', 'Sachin', 'Vikram', 'Anil', 'Sunil', 'Deepak',
        'Rohit', 'Ajay', 'Vishal', 'Pankaj', 'Ramesh', 'Naresh', 'Mahesh', 'Suresh',
        'Priya', 'Divya', 'Sneha', 'Pooja', 'Kavitha', 'Shruthi', 'Anjali', 'Neha',
        'Meera', 'Geetha', 'Latha', 'Kiran', 'Sunita', 'Rita', 'Sita', 'Gita'
    ];
    
    const lastNames = [
        'Patel', 'Sharma', 'Gupta', 'Singh', 'Kumar', 'Verma', 'Yadav', 'Pandey',
        'Joshi', 'Mishra', 'Shukla', 'Chauhan', 'Srivastava', 'Tripathi', 'Dubey',
        'Nair', 'Menon', 'Iyer', 'Shetty', 'Reddy', 'Naidu', 'Rao', 'Naik', 'Khan',
        'Malik', 'Chopra', 'Bhat', 'Desai', 'Mehta', 'Bhatia', 'Bhardwaj', 'Chawla'
    ];
    
    const specialities = [
        'General physician', 'Gynecologist', 'Dermatologist', 'Pediatricians',
        'Neurologist', 'Gastroenterologist', 'Cardiologist', 'Endocrinologist'
    ];
    
    const degrees = [
        'MBBS', 'MBBS, MD', 'MBBS, MS', 'MBBS, DM', 'MBBS, DNB', 
        'MBBS, MD, DM', 'BDS', 'BAMS', 'BHMS', 'BUMS'
    ];
    
    const experiences = [
        '1 Years', '2 Years', '3 Years', '4 Years', '5 Years', 
        '6 Years', '7 Years', '8 Years', '9 Years', '10 Years',
        '11 Years', '12 Years', '13 Years', '14 Years', '15 Years',
        '16 Years', '17 Years', '18 Years', '19 Years', '20 Years',
        '21 Years', '22 Years', '23 Years', '24 Years', '25 Years',
        '26 Years', '27 Years', '28 Years', '29 Years', '30 Years'
    ];
    
    const abouts = [
        'Experienced doctor with expertise in treating various conditions.',
        'Committed to providing quality healthcare to patients.',
        'Focused on preventive medicine and patient education.',
        'Skilled in diagnostic and treatment procedures.',
        'Passionate about delivering comprehensive medical care.',
        'Dedicated to early diagnosis and effective treatment strategies.',
        'Specialized in patient care with years of experience.',
        'Committed to delivering excellent medical services.',
        'Focused on evidence-based medical practice.',
        'Dedicated to patient welfare and health promotion.'
    ];
    
    const doctors = [];
    
    for (let i = 0; i < count; i++) {
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        const name = `Dr. ${firstName} ${lastName}`;
        
        const doctor = {
            name: name,
            email: `doctor${i+1}@yelahankamedical.com`,
            password: 'hashed_password', // In real application, you'd hash the password
            image: `https://api.dicebear.com/6.x/avataaars/svg?seed=${name.replace(/\s+/g, '')}`,
            speciality: specialities[Math.floor(Math.random() * specialities.length)],
            degree: degrees[Math.floor(Math.random() * degrees.length)],
            experience: experiences[Math.floor(Math.random() * experiences.length)],
            about: abouts[Math.floor(Math.random() * abouts.length)],
            available: true,
            fees: Math.floor(Math.random() * 500) + 100, // Random fees between 100-600
            address: {
                line1: `${Math.floor(Math.random() * 100) + 1}th Cross, ${Math.floor(Math.random() * 10) + 1}rd Block`,
                line2: 'Yelahanka, Bangalore'
            },
            date: Date.now()
        };
        
        doctors.push(doctor);
    }
    
    return doctors;
};

// Function to populate doctors
const populateDoctors = async () => {
    try {
        await connectDB();
        
        // Generate 100 doctors from Yelahanka
        const yelahankaDoctors = generateYelahankaDoctors(100);
        
        // Clear existing doctors if needed (optional - comment out if you don't want to clear)
        // await doctorModel.deleteMany({});
        
        // Insert the doctors
        await doctorModel.insertMany(yelahankaDoctors);
        
        console.log(`Successfully added ${yelahankaDoctors.length} doctors from Yelahanka to the database!`);
        
        // Close the connection
        await mongoose.connection.close();
    } catch (error) {
        console.error('Error populating doctors:', error);
        process.exit(1);
    }
};

// Run the population script
populateDoctors();