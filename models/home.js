
const mongoose=require('mongoose');

const homeSchema=new mongoose.Schema({
  houseName:{
    type:String,
    required:true
  },
  rating:{
    type:Number,
    required:true
  },
  rate:{
    type:Number,
    required:true
  },
  location:{
    type:String,
    required:true
  },
  photo:{
    type:String,
  },
  host:{
    type:mongoose.Schema.Types.ObjectId,
    ref:'User',
    required:true
  }
}
);
// homeSchema.pre('findOneAndDelete', async function(next) {
//   console.log("pre hook")
//   const homeId = this.getQuery()._id;
//   await favourite.deleteMany({houseId: homeId});
//   next();
// });



module.exports = mongoose.model("Home", homeSchema);
