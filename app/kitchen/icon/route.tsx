import { ImageResponse } from "next/og";
export async function GET(req:Request){
 const size=new URL(req.url).searchParams.get("size")==="192"?192:512;
 return new ImageResponse(<div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",background:"#201510",color:"#ffb35c",fontSize:size*0.65,fontWeight:800}}>E</div>,{width:size,height:size});
}