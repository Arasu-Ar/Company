const multer = require('multer');
const path = require('path');

const storage = multer.memoryStorage();
const checkFileFilter = (req,file,cb) =>{
  if(file.mimetype.startsWith('image')){
      cb(null,true)
  }else{
    cb(new Error('Not an image! Please upload only images'))
  }
}

module.exports = multer({
    storage: storage,
    fileFilter: checkFileFilter,
    limits : {
        fieldSize : 5*1024*1024 //5MB file size limit
    }
})