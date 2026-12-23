import { Html, Head, Main, NextScript } from "next/document";
import { montserrat, poppins, poppinsItalic, geist } from "@/lib/fonts";

export default function Document() {
  return (
    <Html
      lang="en"
      className={`${montserrat.variable} ${poppins.variable} ${poppinsItalic.variable} ${geist.variable}`}
    >
      <Head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.__reecommDeferScript=window.__reecommDeferScript||function(src){
                var go=function(){var t=document.createElement("script");t.async=true;t.src=src;document.head.appendChild(t);};
                var idle=function(){"requestIdleCallback" in window?window.requestIdleCallback(go,{timeout:4000}):setTimeout(go,1);};
                document.readyState==="complete"?idle():window.addEventListener("load",idle,{once:true});
              };
              (function(c,a,i){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                c.__reecommDeferScript("https://www.clarity.ms/tag/"+i);
              })(window, "clarity", "ykp225s01b");
            `,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              !function(f,v,n)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];f.__reecommDeferScript(v)}(window,
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '1430641762256469');
              fbq('track', 'PageView');
            `,
          }}
        />
      </Head>

      <body className="antialiased">
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1430641762256469&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}