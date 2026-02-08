import Head from "next/head";
import { useRouter } from "next/router";

import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";

function ContactNarendra({}) {
  const router = useRouter();

  const { locale } = router;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Judul halaman",
          text: "Cek konten ini!",
          url: window.location.href,
        });
        console.log("Berhasil share");
      } catch (error) {
        console.error("Share dibatalkan", error);
      }
    } else {
      alert("Browser tidak mendukung fitur share");
    }
  };

  return (
    <div
      className="
    min-h-screen
    flex flex-col items-center
    py-8 md:py-12
    px-2 md:px-4
    bg-primarygreen
  "
    >
      <Head>
        <title>Narendra Hanif</title>
        <meta name="description" content={"Narendra Hanif"} />
      </Head>
      <a href="https://mig.id" target="_blank" rel="noopener noreferrer">
        <img
          className={"mt-0 md:mt-5 w-[104px] h-[40px] md:h-[70px] md:w-[181px]"}
          // style={{ width: 259, height: 100 }}
          src={`/image/mig2logo.png`}
        />
      </a>
      <img
        className={
          "mt-5 md:mt-[38px] w-[329px] h-[97px] md:w-[465px] md:h-[114px]"
        }
        src={`/image/collaborate.png`}
      />
      <img
        className={
          "mt-2 md:mt-12 w-[236px] h-[150px] md:w-[455px] md:h-[290px]"
        }
        src={`/image/landing.png`}
      />
      <div className={"mt-5 md:mt-[28px] flex flex-col gap-[15px]"}>
        <p className={"font-inter font-bold text-[28px]/[42px] text-white"}>
          Narendra Hanif
        </p>
        <p
          className={
            "font-inter font-normal text-[16px]/[27px] text-white text-center"
          }
        >
          Business Development Lead
        </p>
      </div>
      <div className={"mt-5 flex justify-center gap-5"}>
        <a
          href="https://wa.me/62811982675?text=Halo%20saya%20tertarik%20dengan%20layanan%20Anda"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            style={{ width: 21, height: 23 }}
            src={`/image/whatsappicon.png`}
          />
        </a>

        <a href="mailto:help@mitrasolusi.group?subject=Kerja%20Sama&body=Halo%20saya%20tertarik%20dengan%20layanan%20Anda">
          <img style={{ width: 24, height: 23 }} src={`/image/emailicon.png`} />
        </a>
      </div>
      {/* <a href="/contact.vcf">
        <div
          className={
            "mt-5 hover:cursor-pointer bg-white rounded-[50px] w-[540px] h-[50px] flex justify-center items-center"
          }
        >
          <p
            className={
              "bg-[linear-gradient(90deg,#2BCBD3_0%,#03A0E3_100%)] bg-clip-text text-transparent text-[16px]/6 font-poppinsbold font-bold"
            }
          >
            Add to Contact
          </p>
        </div>
      </a> */}

      <div className={"mt-12 h-[1px] bg-white w-full md:w-[540px]"} />
      <div
        className={
          "mt-5 md:mt-12 w-full md:w-[521px] text-center flex flex-col gap-5"
        }
      >
        <p className={"text-white text-[16px]/[27px] font-inter font-normal"}>
          Hi, nice to meet you!
          <br />
          We are Mitramas Infosys Global (MIG), a technology solutions partner
          delivering cost-effective IT solutions through Hardware Managed
          Services, IT Talent Solutions, and Software Development.
        </p>
        <p className={"text-white text-[16px]/[27px] font-inter font-normal"}>
          Founded in 2003, and based in Jakarta with service points across
          Indonesia, we have supported organizations across various
          industries—including banking, SOEs, government institutions, and
          startups—to reduce complexity and optimize IT operations.
        </p>
        <p className={"text-white text-[16px]/[27px] font-inter font-normal"}>
          Looking forward to connecting.
        </p>
      </div>
      <div className={"mt-12 h-[1px] bg-white w-full md:w-[540px]"} />
      <div
        className={
          "mt-12 w-full flex flex-col gap-6 md:gap-5 md:justify-center md:items-center"
        }
      >
        <a href="https://mig.id" target="_blank" rel="noopener noreferrer">
          <div
            className={
              "bg-white rounded-[50px] h-[62px] w-full md:w-[540px] flex justify-center items-center gap-[11px]"
            }
          >
            <img style={{ width: 24, height: 23.59 }} src={`/image/web.png`} />
            <p className={"text-primary100 text-[16px]/6 font-inter font-bold"}>
              Our Website
            </p>
          </div>
        </a>
        <a
          href="https://www.google.com/maps?ll=-6.229458,106.853636&z=15&t=m&hl=id&gl=ID&mapclient=embed&cid=15536433628424108428"
          target="_blank"
          rel="noopener noreferrer"
        >
          <div
            className={
              "bg-white rounded-[50px] h-[62px] w-full md:w-[540px] flex justify-center items-center gap-[11px]"
            }
          >
            <img style={{ width: 24 }} src={`/image/location.png`} />
            <p className={"text-primary100 text-[16px]/6 font-inter font-bold"}>
              Our Location
            </p>
          </div>
        </a>
      </div>
    </div>
  );
}

export default ContactNarendra;
