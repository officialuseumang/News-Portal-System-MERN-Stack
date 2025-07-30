import React from "react"
import { Link } from "react-router-dom"

const Footer = () => {
  return (
    <div className="bg-gray-800 text-white py-6 sm:py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
        {/* About Us */}
        <div className="sm:col-span-2 md:col-span-1">
          <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">About Us</h2>
          <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">
            We are committed to delivering the best service and information. Our
            mission is to enrich lives through exceptional digital experiences.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Quick Links</h2>

          <ul className="space-y-1 sm:space-y-2 text-gray-400 text-sm">
            <li>
              <Link to={"/"} className="hover:text-white transition-colors">
                Home
              </Link>
            </li>

            <li>
              <Link to={"/about"} className="hover:text-white transition-colors">
                About Us
              </Link>
            </li>

            <li>
              <Link to={"/news"} className="hover:text-white transition-colors">
                News Articles
              </Link>
            </li>

            <li>
              <Link to={"/"} className="hover:text-white transition-colors">
                Contact
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact Us */}
        <div>
          <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Contact Us</h2>

          <div className="text-gray-400 text-xs sm:text-sm space-y-1">
            <p>Kathmandu, Nepal</p>
            <p>Email: info@example.com</p>
            <p>Phone: +977 9999999999</p>
          </div>
        </div>
      </div>

      {/* Social Media and Copyright */}
      <div className="mt-6 sm:mt-8 border-t border-gray-700 pt-4 sm:pt-6 text-center text-gray-500 text-xs sm:text-sm px-4">
        <p className="mb-2 sm:mb-3">Follow us on:</p>

        <div className="flex justify-center flex-wrap gap-3 sm:gap-4 mb-3 sm:mb-4">
          <a href="#" className="hover:text-white transition-colors">
            Facebook
          </a>

          <a href="#" className="hover:text-white transition-colors">
            Twitter
          </a>

          <a href="#" className="hover:text-white transition-colors">
            LinkedIn
          </a>

          <a href="#" className="hover:text-white transition-colors">
            Instagram
          </a>
        </div>

        <p>
          &copy; {new Date().getFullYear()} Morning Dispatch. All rights
          reserved.
        </p>
      </div>
    </div>
  )
}

export default Footer
