import Data1 from "$lib/pincode_IN_Selected.json";
import { bankData } from "./classificationWiseBankData";

export function getStateOptions() {
  return Object.keys(Data1).map(state => ({
    label: state,
    value: state,
    cities: Object.keys(Data1[state]).map(city => ({
      label: city,
      value: city
    }))
  }));
}

export function bankNameWithOutNBFC() {
  return bankData
    .filter(item => item.Classification !== 'NBFC') // ❌ Remove NBFC
    .map(item => ({
      value: item.Name,
      label: item.Name
    }));
}

export function creditScore(){
  return [
    {label:'No cibil', value:"0"},
    {label:'650-699', value:"1"},
    {label:'700-729', value:"2"},
    {label:'730-749', value:"3"},
    {label:'750-779', value:"4"},
    {label:'780-799', value:"5"},
    {label:'more than 800', value:"6"},
  ]
}