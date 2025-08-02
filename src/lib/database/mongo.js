import { MongoClient } from "mongodb";
import { MONGODB_URI } from "$env/static/private";
export async function connectToCluster() {
  let mongoClient;
  try {
    mongoClient = new MongoClient(MONGODB_URI);
    await mongoClient.connect();
    return mongoClient;
  } catch (error) {
    console.error("Connection to MongoDB Atlas failed!", error);
    process.exit();
  }
}

let mongoClient = await connectToCluster();
export const UserApplication = mongoClient.db("development");
export const Feedback = UserApplication.collection("feedbackData");
export const Testimonials = UserApplication.collection("testimonials");
export const AgentList = UserApplication.collection("agentList");
export const ContactInfo = UserApplication.collection("contactInfo");
export const Identification = mongoClient.db("Identification");
export const SEO = mongoClient.db("Search_Engine_Optimization");
export const Applicant = UserApplication.collection("users");
export const Affiliates = UserApplication.collection("affiliates");
export const formDB = mongoClient.db("Digital DSA_data");
export const blogDB = mongoClient.db("newBlogDb");
export const user_data = formDB.collection("user_data");
export const broker_data = formDB.collection("broker_data");
export const controller_data = formDB.collection("controller_data");
export const admin_data = formDB.collection("admin_data");
export const super_user = formDB.collection("super_user");
export const blog = blogDB.collection("blog");
export const mediaCollection = blogDB.collection("mediaCollection");
export const tagColl = blogDB.collection("tagColl");
export const faqColl = blogDB.collection("faqColl");
export const authorColl = blogDB.collection("authorColl");
export const blogLogin = blogDB.collection("blogLogin");
export const scrapeData = blogDB.collection("scrapeData");
export const adminAuth = mongoClient.db("adminAuth");
export const adminCredentials = adminAuth.collection("adminCredentials");
export const loanIDs = mongoClient.db("loanIDs");
export const appoinmentData = mongoClient.db("appoinmentData");
export const appointments = appoinmentData.collection("appointments");
export const AllAppointmentSchedule =
  UserApplication.collection("appointmentData");
export const FileCounterData = UserApplication.collection("FileCounters");
export const ticketData = UserApplication.collection("ticketData");
export const userDocuments = UserApplication.collection("userDocuments");
export const bankEligibility = mongoClient.db("bankEligibility");
export const allBanksData = bankEligibility.collection("banksData");
