const SHEET_NAME = 'Sheet1'; // Change this if your Google Sheet tab has a different name

function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    
    // Handle Custom Action to Clear Data from the Admin Dashboard
    if (e.parameter.action === 'clearData') {
      const lastRow = sheet.getLastRow();
      const lastCol = sheet.getLastColumn();
      if (lastRow > 1) {
        // Clear from row 2 downward to keep the header intact
        sheet.getRange(2, 1, lastRow - 1, lastCol).clearContent();
      } else if (lastRow === 1) {
         // Check if row 1 is data or headers. Usually A1 says "Timestamp".
         const val = sheet.getRange(1, 1).getValue().toString().toLowerCase();
         if (val !== 'timestamp' && val !== 'time') {
            sheet.clearContents(); // Clear headers too if it doesn't look like a header
         }
      }
      return ContentService.createTextOutput(JSON.stringify({ 'result': 'success', 'message': 'All data cleared' }))
                           .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Handle Standard Form Submission
    const timestamp = new Date();
    const name = e.parameter.name || '';
    const place = e.parameter.place || '';
    const contact = e.parameter.contact || '';
    const state = e.parameter.state || '';
    const interested_pets = e.parameter.interested_pets || '';
    
    // Append the data as a new row in the spreadsheet
    sheet.appendRow([
      timestamp, 
      name, 
      place, 
      contact, 
      state, 
      interested_pets
    ]);
    
    return ContentService
      .createTextOutput(JSON.stringify({ 'result': 'success', 'row': sheet.getLastRow() }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ 'result': 'error', 'error': error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Handle GET Requests (Used by Admin Dashboard to view data)
function doGet(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    const dataRange = sheet.getDataRange();
    
    // Using getDisplayValues returns visually correctly formatted dates/numbers as strings
    const values = dataRange.getDisplayValues(); 
    
    // Check if the request is JSONP (contains a callback parameter)
    if (e.parameter.callback) {
      return ContentService.createTextOutput(e.parameter.callback + '(' + JSON.stringify({ 'result': 'success', 'data': values }) + ')')
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    
    return ContentService
      .createTextOutput(JSON.stringify({ 'result': 'success', 'data': values }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ 'result': 'error', 'error': error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
