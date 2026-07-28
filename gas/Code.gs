/**
 * Google Apps Script Web App for Enrollment Form & Admin Dashboard
 * 
 * IMPORTANT: You must redeploy this as a "New Deployment" every time you make changes.
 * Choose: Execute as "Me", Who has access "Anyone".
 */

// Replace this with your actual Google Sheet ID
const SPREADSHEET_ID = '15gceD5e33yhKwK_luzITnT6zyF_VQGmasWUAEragoIc'; 
const SHEET_NAME = 'Registration'; 

const HEADERS = [
  "Student Full Name",
  "Father's / Parent's Name",
  "Phone Number",
  "WhatsApp Number",
  "Email",
  "Gender",
  "Age",
  "Education Level",
  "Course Selection",
  "Submission Date",
  "Submission Time"
];

// =====================================================================
// GET REQUEST - Fetches all records for records.html
// =====================================================================
function doGet(e) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = ss.getSheetByName(SHEET_NAME);
    
    // If sheet doesn't exist, create it with headers
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
      sheet.setFrozenRows(1);
    }

    // getDisplayValues() converts dates/numbers into exact readable strings
    const data = sheet.getDataRange().getDisplayValues(); 
    
    if (data.length <= 1) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        data: []
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    const headersRow = data[0];
    const records = [];
    
    for (let i = 1; i < data.length; i++) {
      let row = data[i];
      let record = {};
      
      // Safely map spreadsheet columns to JSON keys
      record.studentName = row[headersRow.indexOf("Student Full Name")] || "";
      record.parentName = row[headersRow.indexOf("Father's / Parent's Name")] || "";
      record.phoneNumber = row[headersRow.indexOf("Phone Number")] || "";
      record.whatsappNumber = row[headersRow.indexOf("WhatsApp Number")] || "";
      record.email = row[headersRow.indexOf("Email")] || "";
      record.gender = row[headersRow.indexOf("Gender")] || "";
      record.age = row[headersRow.indexOf("Age")] || "";
      record.educationLevel = row[headersRow.indexOf("Education Level")] || "";
      record.courseSelection = row[headersRow.indexOf("Course Selection")] || "";
      record.submissionDate = row[headersRow.indexOf("Submission Date")] || "";
      record.submissionTime = row[headersRow.indexOf("Submission Time")] || "";
      
      records.push(record);
    }
    
    // Reverse so newest records appear at the top
    records.reverse();

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      data: records
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// =====================================================================
// POST REQUEST - Saves new enrollments from index.html
// =====================================================================
function doPost(e) {
  try {
    let payload = e.postData.contents;
    let data;
    
    try {
      data = JSON.parse(payload);
    } catch(err) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "error",
        message: "Invalid JSON payload"
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = ss.getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
      sheet.setFrozenRows(1);
    }
    
    const now = new Date();
    // Format date and time matching the timezone of the script
    const submissionDate = Utilities.formatDate(now, Session.getScriptTimeZone(), "yyyy-MM-dd");
    const submissionTime = Utilities.formatDate(now, Session.getScriptTimeZone(), "HH:mm:ss");
    
    const rowData = [
      data.studentName || "",
      data.parentName || "",
      data.phoneNumber || "",
      data.whatsappNumber || "",
      data.email || "",
      data.gender || "",
      data.age || "",
      data.educationLevel || "",
      data.courseSelection || "",
      submissionDate,
      submissionTime
    ];
    
    sheet.appendRow(rowData);
    
    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      message: "Row added successfully"
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
