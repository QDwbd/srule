export default async function(ctx) {

  const C = {
    bg:          { light:'#FFFFFF', dark:'#050506' },
    text:        { light:'#111114', dark:'#F7F7F8' },
    dim:         { light:'#7B7B84', dark:'#85858E' },
    panel:       { light:'#F5F5F7', dark:'#111114' },
    hairline:    { light:'#E4E4E8', dark:'#242429' },
    chip:        { light:'#E8E8ED', dark:'#202025' },
    accent:      { light:'#7446D8', dark:'#B765FF' },
    ok:          { light:'#2F9E58', dark:'#C7FF18' },
    warn:        { light:'#8A4FC4', dark:'#C887FF' },
    fail:        { light:'#D64545', dark:'#FF626A' },
    terminalDim: { light:'#696971', dark:'#A5A5AE' }
  };


  const BASE_UA =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';


  const commonHeaders = {
    'User-Agent': BASE_UA
  };


  async function timed(fn){

    const start = Date.now();

    try{

      const result = await fn();

      return {
        ...result,
        ms: Date.now()-start
      };

    }catch{

      return {
        code:'ERR',
        ms:Date.now()-start
      };

    }
  }



  // IP地区检测
  async function fetchProxy(){

    try{

      const res = await ctx.http.get(
        'http://ip-api.com/json/?lang=zh-CN',
        {
          timeout:4000
        }
      );


      if(!res){
        return {
          code:'ERR',
          cc:'XX'
        };
      }


      const data = JSON.parse(
        await res.text()
      );


      const cc =
        data.countryCode || 'XX';


      return {
        code:cc==='XX'?'ERR':'OK',
        cc
      };


    }catch{

      return {
        code:'ERR',
        cc:'XX'
      };

    }

  }



  // 通用HTTP探测
  async function httpProbe(url, options={}){

    const res = await ctx.http.get(
      url,
      {
        timeout:5000,
        headers:commonHeaders,
        followRedirect:true,
        ...options
      }
    ).catch(()=>null);


    if(!res){
      return { code:'ERR' };
    }
    const status = res.status || res.statusCode || 0;
    if(status >= 400){
      return { code:'ERR' };
    }
    const body = await res.text().catch(()=>'');
    if(/not available in your (country|region)|unsupported_country|isn't available in your/i.test(body)){
      return { code:'ERR' };
    }
    return { code:'OK' };

  }



  async function checkNetflix(){

    return httpProbe(
      'https://www.netflix.com/title/70143836'
    );

  }



  async function checkDisney(){

    return httpProbe(
      'https://www.disneyplus.com'
    );

  }



  async function checkChatGPT(){

    const res =
      await ctx.http.get(
        'https://chatgpt.com/cdn-cgi/trace',
        {
          timeout:4000,
          headers:commonHeaders
        }
      ).catch(()=>null);



    if(!res){

      return {
        code:'ERR'
      };

    }



    const body =
      await res.text()
      .catch(()=>'');



    const match =
      body.match(
        /loc=([A-Z]{2})/
      );



    return {
      code:
        match ?
        match[1] :
        'OK'
    };

  }



  async function checkClaude(){

    return httpProbe(
      'https://claude.ai/login'
    );

  }



  async function checkGemini(){

    return httpProbe(
      'https://gemini.google.com/app'
    );

  }




  const [
    proxy,
    netflix,
    disney,
    chatgpt,
    claude,
    gemini

  ] = await Promise.all([

    timed(fetchProxy),

    timed(checkNetflix),

    timed(checkDisney),

    timed(checkChatGPT),

    timed(checkClaude),

    timed(checkGemini)

  ]);




  // 地区/状态处理
  const resultInfo = (
    result,
    fallbackRegion
  )=>{


    const available =
      result.code !== 'ERR';


    let region='--';



    if(available){

      if(
        result.code &&
        result.code.length===2 &&
        result.code!=='OK'
      ){

        region=result.code;

      }else{

        region=fallbackRegion || 'XX';

      }

    }



    return {

      available,

      region,

      ms:result.ms

    };

  };





  const streaming=[

    {
      name:'YouTube',
      info:{
        available:proxy.code==='OK',
        region:proxy.cc,
        ms:proxy.ms
      }
    },


    {
      name:'Netflix',
      info:
        resultInfo(
          netflix,
          proxy.cc
        )
    },


    {
      name:'Disney+',
      info:
        resultInfo(
          disney,
          proxy.cc
        )
    }

  ];





  const ai=[

    {
      name:'ChatGPT',
      info:
        resultInfo(
          chatgpt,
          proxy.cc
        )
    },


    {
      name:'Claude',
      info:
        resultInfo(
          claude,
          proxy.cc
        )
    },


    {
      name:'Gemini',
      info:
        resultInfo(
          gemini,
          proxy.cc
        )
    }

  ];



  const allServices=[
    ...streaming,
    ...ai
  ];



  const okCount =
    allServices.filter(
      item=>item.info.available
    ).length;



  const lockedCount =
    allServices.length-okCount;



  const now=new Date();


  const time =
    `${String(now.getHours()).padStart(2,'0')}:${
      String(now.getMinutes()).padStart(2,'0')
    }`;



  const responseColor=(ms,available)=>{

    if(!available)
      return C.fail;


    if(ms>=1500)
      return C.warn;


    return C.terminalDim;

  };
  const isMedium =
    ctx.widgetFamily === 'systemMedium';


  const isLarge =
    ctx.widgetFamily === 'systemLarge';



  const TerminalReadout = (info)=>({

    type:'stack',

    direction:'row',

    alignItems:'center',

    gap:isMedium?3:6,

    width:isMedium?82:108,


    children:[


      {
        type:'stack',

        padding:[
          2,
          isMedium?4:6
        ],

        backgroundColor:C.chip,

        borderRadius:4,

        alignItems:'center',

        justifyContent:'center',


        children:[

          {
            type:'text',

            text:info.region,

            font:{
              size:isMedium?8:10,
              weight:'semibold',
              design:'monospaced'
            },

            textColor:C.text,

            maxLines:1,

            textAlignment:'center'
          }

        ]

      },



      {
        type:'spacer'
      },



      {
        type:'text',

        text:`${info.ms}ms`,

        font:{
          size:isMedium?8:10,
          weight:'medium',
          design:'monospaced'
        },

        textColor:
          responseColor(
            info.ms,
            info.available
          ),

        maxLines:1
      },



      {
        type:'stack',

        width:isMedium?5:6,

        height:isMedium?5:6,

        borderRadius:3,

        backgroundColor:
          info.available ?
          C.ok :
          C.fail,

        children:[]
      }


    ]

  });





  const ServiceRow = item =>({


    type:'stack',

    direction:'row',

    alignItems:'center',

    gap:isMedium?4:8,


    children:[


      {
        type:'text',

        text:item.name,

        font:{
          size:isMedium?11:13,
          weight:'medium'
        },

        textColor:C.text,

        flex:1,

        maxLines:1
      },



      TerminalReadout(
        item.info
      )

    ]

  });






  const Hairline = ()=>({


    type:'stack',

    height:1,

    backgroundColor:C.hairline


  });







  const Group = (label,items)=>{


    const groupOk =
      items.filter(
        item=>item.info.available
      ).length;



    const rows =
      items.map(ServiceRow);




    return {


      type:'stack',

      direction:'column',

      gap:isMedium?4:8,


      padding:
        isMedium ?
        [6,8] :
        [10,12],


      backgroundColor:C.panel,


      borderRadius:
        isMedium ?
        8 :
        10,



      children:[


        {


          type:'stack',

          direction:'row',

          alignItems:'center',


          children:[


            {
              type:'text',

              text:label,

              font:{
                size:isMedium?8:10,
                weight:'bold'
              },

              textColor:C.accent,

              maxLines:1
            },



            {
              type:'spacer'
            },



            {
              type:'text',

              text:
                `${groupOk}/${items.length}`,

              font:{
                size:isMedium?8:10,
                weight:'semibold',
                design:'monospaced'
              },

              textColor:C.dim,

              maxLines:1
            }


          ]

        },



        ...rows.flatMap(
          (row,index)=>
            index===0 ?
            [row] :
            [
              Hairline(),
              row
            ]
        )


      ]

    };


  };
  // 中号小组件
  if(isMedium){

    return {

      type:'widget',

      backgroundColor:C.bg,


      padding:[
        10,
        12,
        10,
        12
      ],


      gap:6,


      children:[



        {

          type:'stack',

          direction:'row',

          alignItems:'center',



          children:[


            {

              type:'stack',

              direction:'row',

              alignItems:'center',

              gap:4,


              children:[


                {

                  type:'image',

                  src:
                    'sf-symbol:antenna.radiowaves.left.and.right',

                  color:C.ok,

                  width:11,

                  height:11

                },


                {

                  type:'text',

                  text:'解锁检测',

                  font:{
                    size:12,
                    weight:'bold'
                  },

                  textColor:C.text,

                  maxLines:1

                },


                {

                  type:'text',

                  text:
                    `${okCount}/${allServices.length}`,

                  font:{
                    size:14,
                    weight:'bold',
                    design:'monospaced'
                  },

                  textColor:C.text,

                  maxLines:1

                }


              ]

            },



            {
              type:'spacer'
            },



            {

              type:'text',

              text:time,

              font:{
                size:10,
                weight:'medium',
                design:'monospaced'
              },

              textColor:C.dim,

              maxLines:1

            }


          ]

        },



        {


          type:'stack',

          direction:'row',

          gap:6,


          children:[


            {

              type:'stack',

              direction:'column',

              flex:1,


              children:[

                Group(
                  '流媒体解锁',
                  streaming
                )

              ]

            },



            {

              type:'stack',

              direction:'column',

              flex:1,


              children:[


                Group(
                  'AI 服务检测',
                  ai
                )

              ]

            }


          ]

        }


      ]

    };

  }







  // 大号 / 小号组件

  return {


    type:'widget',

    backgroundColor:C.bg,


    padding:[
      14,
      16,
      14,
      16
    ],


    gap:10,



    children:[



      {


        type:'stack',

        direction:'column',

        gap:2,



        children:[



          {

            type:'stack',

            direction:'row',

            alignItems:'center',



            children:[


              {

                type:'text',

                text:'HTTP MONITOR',

                font:{
                  size:10,
                  weight:'bold'
                },

                textColor:C.dim,

                maxLines:1

              },


              {
                type:'spacer'
              },


              {

                type:'text',

                text:time,

                font:{
                  size:11,
                  weight:'medium',
                  design:'monospaced'
                },

                textColor:C.dim,

                maxLines:1

              }


            ]

          },



          {


            type:'stack',

            direction:'row',

            alignItems:'center',

            gap:6,



            children:[


              {

                type:'image',

                src:
                  'sf-symbol:antenna.radiowaves.left.and.right',

                color:C.ok,

                width:14,

                height:14

              },


              {

                type:'text',

                text:'解锁检测',

                font:{
                  size:14,
                  weight:'bold'
                },

                textColor:C.text,

                maxLines:1

              }


            ]

          }


        ]

      },






      {


        type:'stack',

        direction:'column',

        gap:1,


        children:[



          {

            type:'stack',

            direction:'row',

            alignItems:'center',

            gap:7,


            children:[


              {

                type:'stack',

                width:7,

                height:7,

                borderRadius:4,


                backgroundColor:
                  lockedCount===0 ?
                  C.ok :
                  C.fail,


                children:[]

              },



              {

                type:'text',

                text:
                  `${okCount}/${allServices.length}`,

                font:{
                  size:25,
                  weight:'bold',
                  design:'monospaced'
                },


                textColor:C.text,


                maxLines:1

              }


            ]

          },



          {

            type:'text',

            text:
              lockedCount===0 ?
              '全部服务已解锁' :
              `${lockedCount} 项服务不可用`,


            font:{
              size:11,
              weight:'medium'
            },


            textColor:
              lockedCount===0 ?
              C.dim :
              C.fail,


            maxLines:1

          }


        ]

      },



      Group(
        '流媒体解锁',
        streaming
      ),



      Group(
        'AI 服务检测',
        ai
      )


    ]

  };


}
