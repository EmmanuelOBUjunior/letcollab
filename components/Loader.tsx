import Image from "next/image"
import { cn } from "@/lib/utils"

const Loader = ({ className }: { className?: string }) => {
  return (
    <div className={cn("loader", className)}>
      <Image
      alt=""
      src='/assets/icons/loader.svg'
      width={32}
      height={32}
      className="animate-spin"
      />
      Loading...
    </div>
  )
}

export default Loader
