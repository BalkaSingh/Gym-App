import { model, Schema } from "mongoose";

interface IVerifCode {
  email: string;
  code: number;
  expiry: Date;
}

const VerifCodeSchema = new Schema<IVerifCode>({
  email: {type: String, required:true, },
  code: {type:Number, required: true},
  expiry: {type:Date, required: true}
});

const VerifCode = model<IVerifCode>("VerifCode", VerifCodeSchema);

export default VerifCode;