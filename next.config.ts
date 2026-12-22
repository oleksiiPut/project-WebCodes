import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  images: {
  remotePatterns: [
    {
      protocol: "https",
      hostname: "ftp.goit.study",
      pathname: "/img/harmoniq/users/**",
    },
  ],
},
};

export default nextConfig;
