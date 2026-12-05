import { cn } from "@/lib/utils"
import Image from "next/image"
import Link from "next/link"

const Header = ({children, className, hideLogoOnMobile}: HeaderProps) => {
  return (
    <div className={cn("header", className)}>
      <Link href='/' className={hideLogoOnMobile ? "hidden md:block" : undefined}>
      <Image
      alt="Logo with name"
      src='/assets/icons/logo.svg'
      className="hidden md:block"
      width={114}
      height={32}
      priority
      />
      <Image
      alt="Logo without name"
      src='/assets/icons/logo-icon.svg'
      className="mr-2 md:hidden"
      width={60}
      height={60}
      priority
      />
      </Link>
      {children}
    </div>
  )
}

export default Header
