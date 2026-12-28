import { ImageResponse } from "next/og";
export async function GET(req: Request) {
 const size = new URL(req.url).searchParams.get("size") === "192" ? 192 : 512;
 return new ImageResponse(
  <div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",background:"#201510"}}>
   <svg width="76%" height="76%" viewBox="0 0 100 100" fill="none">
    <circle cx="50" cy="50" r="48" fill="#D85A27"/>
    <path d="M30 59 C19 58 16 51 18 43 C20 35 26 31 34 32 C37 22 43 18 50 18 C58 18 64 23 66 32 C75 30 82 36 83 44 C85 52 79 59 70 60 L70 75 L30 75 Z" fill="#FFF1D9" stroke="#572817" strokeWidth="3" strokeLinejoin="round"/>
    <path d="M30 63 L70 63 M38 43 L38 55 M62 43 L62 55" stroke="#D85A27" strokeWidth="4" strokeLinecap="round"/>
   </svg>
  </div>, {width:size,height:size,headers:{"Cache-Control":"public, max-age=300"}}
 );
}
