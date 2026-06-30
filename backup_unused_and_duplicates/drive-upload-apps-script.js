const DRIVE_FOLDER_ID = "1uiRidsVjP3AtjInetz9riQ9zfNYkQsqm";

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    let rootFolder = DriveApp.getFolderById(DRIVE_FOLDER_ID);

    // Busca o crea la carpeta del curso (Ej: "3A")
    let courseName = data.course || "Sin Curso";
    let courseFolders = rootFolder.getFoldersByName(courseName);
    let courseFolder;
    if (courseFolders.hasNext()) {
      courseFolder = courseFolders.next();
    } else {
      courseFolder = rootFolder.createFolder(courseName);
    }

    // ACCIÓN: Subir Excel (Crea carpeta y crea la lista de alumnos en Word/Google Docs)
    if (data.action === "createFolder") {
      // Si nos envían la lista de alumnos, creamos el documento de lista
      if (data.studentsList && data.studentsList.length > 0) {
        let listDoc = DocumentApp.create("Lista de Estudiantes - " + courseName);
        let listBody = listDoc.getBody();
        listBody.insertParagraph(0, "Nómina de Estudiantes - Curso " + courseName).setHeading(DocumentApp.ParagraphHeading.HEADING1);
        
        data.studentsList.forEach(function(student) {
          // El nombre puede venir como student.nombre o student.name según el excel
          let studentName = student.nombre || student.name || "Alumno sin nombre";
          listBody.appendListItem(studentName);
        });
        
        listDoc.saveAndClose();
        let listFile = DriveApp.getFileById(listDoc.getId());
        listFile.moveTo(courseFolder);
      }
      return ContentService.createTextOutput("Carpeta de curso y lista de alumnos creada correctamente.");
    } 
    
    // ACCIÓN: Eliminar Cuento
    if (data.action === "deleteStory") {
      let files = courseFolder.getFilesByName(data.title + " - " + data.author);
      let count = 0;
      while (files.hasNext()) {
        let file = files.next();
        file.setTrashed(true);
        count++;
      }
      return ContentService.createTextOutput("Cuento eliminado. (" + count + " archivos procesados)");
    }

    // ACCIÓN POR DEFECTO: Subir un cuento de un niño
    let doc = DocumentApp.create(data.title + " - " + data.author);
    let body = doc.getBody();
    
    body.insertParagraph(0, data.title).setHeading(DocumentApp.ParagraphHeading.HEADING1);
    body.appendParagraph("Autor: " + data.author);
    body.appendParagraph("\n" + data.body);
    
    doc.saveAndClose();
    
    // Movemos el documento del niño adentro de la carpeta de su curso
    let file = DriveApp.getFileById(doc.getId());
    file.moveTo(courseFolder);
    
    return ContentService.createTextOutput("Cuento guardado correctamente en la carpeta " + courseName);
    
  } catch(err) {
    return ContentService.createTextOutput("Error en el servidor: " + err.toString());
  }
}
