import { FaGithub, FaLinkedinIn } from 'react-icons/fa6'
import { SiLeetcode } from 'react-icons/si'
import { HiOutlineMail } from 'react-icons/hi'
import './styles/SocialIcons.css'

const SocialIcons = () => {
  return (
    <>
      <div className="icons-section" id="social">
        <a href="https://github.com/AnmolGarg8" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
          <FaGithub />
        </a>
        <a href="https://linkedin.com/in/anmol-garg2005" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
          <FaLinkedinIn />
        </a>
        <a href="https://leetcode.com/u/anmolgarg8/" target="_blank" rel="noopener noreferrer" aria-label="LeetCode">
          <SiLeetcode />
        </a>
        <a href="mailto:anmolgarg1605@gmail.com" aria-label="Email">
          <HiOutlineMail />
        </a>
      </div>
      
      <a className="resume-button" href="/AnmolGarg_Resume.pdf" target="_blank" rel="noopener noreferrer">
        RESUME
      </a>
    </>
  )
}

export default SocialIcons
