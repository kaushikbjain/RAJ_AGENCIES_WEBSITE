(function () {
  'use strict';

  const CONFIG = {
    whatsappUrl: 'https://wa.me/917411196731',
    desktopVideo: 'videos/landscape-raj.mp4',
    mobileVideo: 'videos/portrait-raj.mp4',
    orderTemplateUrl: 'downloads/Raj-Agencies-Order-Format.xlsx',
    orderTemplateFilename: 'Raj-Agencies-Order-Format.xlsx',
    generatedWorkbookFilename: 'Raj-Agencies-Order-Enquiry.xlsx',
    maxWhatsAppItems: 10
  };

  const EMBEDDED_ORDER_TEMPLATE_BASE64 = 'UEsDBBQABgAIAAAAIQBi7p1oXgEAAJAEAAATAAgCW0NvbnRlbnRfVHlwZXNdLnhtbCCiBAIooAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACslMtOwzAQRfdI/EPkLUrcskAINe2CxxIqUT7AxJPGqmNbnmlp/56J+xBCoRVqN7ESz9x7MvHNaLJubbaCiMa7UgyLgcjAVV4bNy/Fx+wlvxcZknJaWe+gFBtAMRlfX41mmwCYcbfDUjRE4UFKrBpoFRY+gOOd2sdWEd/GuQyqWqg5yNvB4E5W3hE4yqnTEOPRE9RqaSl7XvPjLUkEiyJ73BZ2XqVQIVhTKWJSuXL6l0u+cyi4M9VgYwLeMIaQvQ7dzt8Gu743Hk00GrKpivSqWsaQayu/fFx8er8ojov0UPq6NhVoXy1bnkCBIYLS2ABQa4u0Fq0ybs99xD8Vo0zL8MIg3fsl4RMcxN8bZLqej5BkThgibSzgpceeRE85NyqCfqfIybg4wE/tYxx8bqbRB+QERfj/FPYR6brzwEIQycAhJH2H7eDI6Tt77NDlW4Pu8ZbpfzL+BgAA//8DAFBLAwQUAAYACAAAACEAtVUwI/QAAABMAgAACwAIAl9yZWxzLy5yZWxzIKIEAiigAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKySTU/DMAyG70j8h8j31d2QEEJLd0FIuyFUfoBJ3A+1jaMkG92/JxwQVBqDA0d/vX78ytvdPI3qyCH24jSsixIUOyO2d62Gl/pxdQcqJnKWRnGs4cQRdtX11faZR0p5KHa9jyqruKihS8nfI0bT8USxEM8uVxoJE6UchhY9mYFaxk1Z3mL4rgHVQlPtrYawtzeg6pPPm3/XlqbpDT+IOUzs0pkVyHNiZ9mufMhsIfX5GlVTaDlpsGKecjoieV9kbMDzRJu/E/18LU6cyFIiNBL4Ms9HxyWg9X9atDTxy515xDcJw6vI8MmCix+o3gEAAP//AwBQSwMEFAAGAAgAAAAhACHz4ynTAgAAmgYAAA8AAAB4bC93b3JrYm9vay54bWykVdtu4jAQfV9p/8FrVdqnkIRCgIhQtVBUpL2g7e0FqTKJId46dtZ2ClXVf99xQiiUfei2EdixJzlzZuaM0z9ZZxw9UKWZFBH2Gx5GVMQyYWIZ4eursdPFSBsiEsKloBF+pBqfDD5/6q+kup9LeY8AQOgIp8bkoevqOKUZ0Q2ZUwGWhVQZMbBUS1fnipJEp5SajLtNzwvcjDCBK4RQvQVDLhYspiMZFxkVpgJRlBMD9HXKcl2jZfFb4DKi7ovciWWWA8SccWYeS1CMsjicLIVUZM4h7LXfRmsFvwD+vgdDs/YEpgNXGYuV1HJhGgDtVqQP4vc91/f3UrA+zMHbkFquog/M1nDLSgXvZBVssYIXMN/7MJoP0iq1EkLy3onW3nJr4kF/wTi9qaSLSJ7/IJmtFMeIE23OE2ZoEuEOLOWK7m2oIj8rGAfrsRc029gdbOU8VbCA2p9yQ5Ughg6lMCC1DfWPyqrEHqYSRIx+0T8FUxR6ByQE4cBI4pDM9ZSYFBWKR3gYzq41RDi7mM5GciW4hAaaKfLbIUtoU0a1s6JzDZH+ezPZvrOjVnLYGv+hVxLbdLmQoiqM6v51uiAaFdaanBqF4H4y+gZ1uSQPUCXQQrJp4gmUoXv3NG53m23/vOe0Rl3faXmjY+es1+k5vWFw2uk0vVZ31HuGKFQQxpIUJt1U3mJGuAVlPjB9J+va4nthwZIX/0/e5nLs/Gqobc82UnvG3TC60i8asUu0vmUC0hthx7fKftxfrkrjLUtMCqdqr9WER6q9C8qWKTD2vWPPdoRqWmYR3mM0qhiN4XLssMfI3aFUnqZArZyRKDvgp0qoQuPy5IXD2563Nsc+Riq0ntQk8csa1i8ndMEETWz/ANTOagN4t+Yia0wVE+buihkOnwDoqZjwyxrbw4Ovu26/fjlqh0ftvrsDBkLZdwQA8VQhO1l+Xsmp/qwM/gIAAP//AwBQSwMEFAAGAAgAAAAhAIE+lJfzAAAAugIAABoACAF4bC9fcmVscy93b3JrYm9vay54bWwucmVscyCiBAEooAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKxSTUvEMBC9C/6HMHebdhUR2XQvIuxV6w8IybQp2yYhM3703xsqul1Y1ksvA2+Gee/Nx3b3NQ7iAxP1wSuoihIEehNs7zsFb83zzQMIYu2tHoJHBRMS7Orrq+0LDppzE7k+ksgsnhQ45vgoJRmHo6YiRPS50oY0as4wdTJqc9Adyk1Z3su05ID6hFPsrYK0t7cgmilm5f+5Q9v2Bp+CeR/R8xkJSTwNeQDR6NQhK/jBRfYI8rz8Zk15zmvBo/oM5RyrSx6qNT18hnQgh8hHH38pknPlopm7Ve/hdEL7yim/2/Isy/TvZuTJx9XfAAAA//8DAFBLAwQUAAYACAAAACEAj9lKPqQGAACxHQAAGAAAAHhsL3dvcmtzaGVldHMvc2hlZXQxLnhtbKxZXW/bNhR9H7D/QOi5jSzZcRrDdtFYy1agBbIl7Z4ZmbaJSKJG0XGyYf99lx+WL0U3cwIVqRUf8V4dHl0eKbzTj09lQR6ZbLioZlFyNogIq3Kx5NV6Fn27u37/ISKNotWSFqJis+iZNdHH+c8/TXdCPjQbxhSBDFUzizZK1ZM4bvINK2lzJmpWwZmVkCVV8FWu46aWjC5NUFnE6WAwjkvKq8hmmMhTcojViucsE/m2ZJWySSQrqAL+zYbXzT5bmZ+SrqTyYVu/z0VZQ4p7XnD1bJJGpMwnn9eVkPS+gHk/JSOakycJPyn8H+4vY/DgSiXPpWjESp1B5thyDqd/GV/GNG8zhfM/KU0yiiV75PoGHlKlb6OUnLe50kOy4RuTjdtkWi452fLlLPpn4P69h2OiPwaHj/25f6P51NTJjZxPFb1fiEJIItf3s+j6OhmNR9k4iufTmq7ZLVPf6htJVlzdiRsAoIr1ubiNX3IoFS0PkWw1iz4lk2xows2I75ztGnc1/TtpNmL3q+TLL7xiUNawIIDALStYrhjwTyKiS/9eiAc9/DNAA2Bb04qR59saCmgWnUOMqL+wlVqwooBLpuOI0FzxR3YD42bRvVBKlHqAWV0KoJUUf7NKM2/MtTRfndQfbJPss0LwX3ZO6SRLD7PWxPYK4Pldm8UIYi3Zim4L9YfY/cb4egOUk9EZsDbVPFk+Z6zJYXnB1M6G5zpvLgoQCT5JybVPwPKgT1YMvlQbmDLUS75tYFZ/WsDchDYAzpoAOO7ceTCWFwKgYkwAHF1ACnfihYCRC4CjCxjBr2FAbKdi7n1GFZ1PpdgRWHswpwYEh1ueTCBSizKC22YztDL9SCMQRyf5pLNABjhAfAOF8TgfTONHuBu5G3Llhpj7ZYIWAZJhJAaCLUsQsMsybed5MkudRd9zxPKyw9INQSwDBErOpLGVh1nCXQu0bAvkZJY6C7CEQ6tl0mHphiCWAZJhxNMSpt9l2Rbl/5KEReEKB9ZNN83w9bdEZzFF2M417czVjgAZ2xFDf8TCjsB6jfwRmR2B7/t5O8LTBio/qLPTxdmvBp3F2uF+MYw7k7IjxmahJJ2VstifPMz4ojOf8AIfjs/nopf56Cyz6MI4ol7uVxb40AKLLpChEE9g/V7VsZv09QLrLLPo8kDIAsngwChAMhTkUbrshZLO4mlkAaRRF8hQiEcIptGHSCaNp5JDsEwhlOE4n9eRZ8Ubbp5+SvhSOQRpFSAZjvJZHXs2vL6kEuvqqKYc4qnlrP9QZxmO83kdeRq8RS3r42jx6ScD6IfV6iKZG2OifFZH3P8trHQav7Ys4qkVQJl+9u7jfF5HHidv4WWdHqtlEaxWF8kSFOWz6ud5kFi/xrVlEU+tAMpwnM+rH19PAmN3CFYrsHYc5bPqx9yTwN0d4qkV+juO83n14/BJYPEOwWoFJo+j/Ffaflxe/33gr0SHYLVCKMNxPq9+XD4NXN4hSK0AyXCUz6ofl08Dl3eIp1bo8jjO59WPy6eByzsEqxW4PI7yWfXj8vpPrE5thS7vBiEBMxzn8+rH5dPA5R2C1QpcHkf5rPpxeb3b0VErdHk3yFMLxfm8+nH5NHB5h2C1ApfHUT6rflxeP9w7aoUv8W6Qp9aPXuPTflzepPFe5B2C1QpcHkd5ag37cXmTxnvfcgj2rRDKcJzPqx+XHwYu7xCkVoBkOMpn1Y/LDwOXd4inVujyOM7n1Y/LDwOXdwhWK3B5HOWz6sfl9a6NvxId4qkVvsvjOJ9XPy4PW7CdvxMdgtUKXB5H+az6cXnYQ++qFbq8G4R9C8dZXnar3m7Glkyumd7fbkgutnoLegh7Qy162MI3+8tdfAhb+3rno4u32+OH9PPpEnZ/v9OCw1E3j/bXS+F6/iminmvYhy94o2AbvyjE7qqg1YPdMoZuwS9SCvmVNY3rPhCmgTuudOPoW8UhyiCzaLERomHkVknoVL0jN5zlrCHQ2rgST6w5A0Htfv5iPFlonY42TdIXmia63bYtaDKP3DXsJd6Z/NE0bs9PY3+OP5jzbiMKFhFo5kmqBOx4raGFp5i821DoNr1Wi9+3tFLQYWv1+KWCXIQScxlSbct7+OouQRRcgwwOolyNJ1eni5LYXpLuJLWThv3FFwToKAL9Dt1f+krlmkN1FNCs0f2QC1ho0vZM7Bfo9JhKsD0d8+sG2pwMxBronspKCJik/XLoWW1r27Ha7zPD01FIDj0XU4xQbNBybXJaM9PVaZut8/8AAAD//wMAUEsDBBQABgAIAAAAIQDppiW4ZgYAAFMbAAATAAAAeGwvdGhlbWUvdGhlbWUxLnhtbOxZzW4bNxC+F+g7EHtPLNmSYhmRA0uW4jZxYthKihypXWqXEXe5ICk7uhXJsUCBomnRS4HeeijaBkiAXtKncZuiTYG8QofkSlpaVGwnBvoXHWwt9+P8z3CGunrtQcrQIRGS8qwVVC9XAkSykEc0i1vBnX7v0nqApMJZhBnPSCuYEBlc23z/vat4QyUkJQj2Z3IDt4JEqXxjZUWGsIzlZZ6TDN4NuUixgkcRr0QCHwHdlK2sViqNlRTTLEAZToHs7eGQhgT1Nclgc0q8y+AxU1IvhEwcaNLE2WGw0aiqEXIiO0ygQ8xaAfCJ+FGfPFABYlgqeNEKKuYTrGxeXcEbxSamluwt7euZT7Gv2BCNVg1PEQ9mTKu9WvPK9oy+ATC1iOt2u51udUbPAHAYgqZWljLNWm+92p7SLIHs10XanUq9UnPxJfprCzI32+12vVnIYokakP1aW8CvVxq1rVUHb0AWX1/A19pbnU7DwRuQxTcW8L0rzUbNxRtQwmg2WkBrh/Z6BfUZZMjZjhe+DvD1SgGfoyAaZtGlWQx5ppbFWorvc9EDgAYyrGiG1CQnQxxCFHdwOhAUawZ4g+DSG7sUyoUlzQvJUNBctYIPcwwZMaf36vn3r54/Ra+ePzl++Oz44U/Hjx4dP/zR0nI27uAsLm98+e1nf379Mfrj6TcvH3/hx8sy/tcfPvnl58/9QMiguUQvvnzy27MnL7769PfvHnvgWwIPyvA+TYlEt8gR2ucp6GYM40pOBuJ8O/oJps4OnABtD+muShzgrQlmPlybuMa7K6B4+IDXx/cdWQ8SMVbUw/lGkjrAXc5ZmwuvAW5oXiUL98dZ7GcuxmXcPsaHPt4dnDmu7Y5zqJrToHRs30mII+Yew5nCMcmIQvodHxHi0e4epY5dd2kouORDhe5R1MbUa5I+HTiBNN+0Q1Pwy8SnM7jasc3uXdTmzKf1Njl0kZAQmHmE7xPmmPE6Hiuc+kj2ccrKBr+JVeIT8mAiwjKuKxV4OiaMo25EpPTtuS1A35LTb2CoV16377JJ6iKFoiMfzZuY8zJym486CU5zr8w0S8rYD+QIQhSjPa588F3uZoh+Bj/gbKm771LiuPv0QnCHxo5I8wDRb8aiqNpO/U1p9rpizChU43fFeHo6bcHR5EuJnRMleBnuX1h4t/E42yMQ64sHz7u6+67uBv/5urssl89abecFFprkeV9suuR0aZM8pIwdqAkjN6XpkyUcFlEPFk0Db6a42dCUJ/C1KO4OLhbY7EGCq4+oSg4SnEOPXTUjXywL0rFEOZcw25llM3ySE7TNOEmhzTaTYV3PDLYeSKx2eWSX18qz4YyMmRRjM39OGa1pAmdltnbl7ZhVrVRLzeaqVjWimVLnqDZTGXy4qBoszqwJXQiC3gWs3IARXcsOswlmJNJ2t3Pz1C2a9YW6SCY4IoWPtN6LPqoaJ01jZRpGHh/pOe8UH5W4NTXZt+B2FieV2dWWsJt67228NB1u517SeXsiHVlWTk6WoaNW0Kyv1gMU4rwVDGGsha9pDl6XuvHDLIa7oVAJG/anJrMJ17k3m/6wrMJNhbX7gsJOHciFVNtYJjY0zKsiBFhmhnAj/2odzHpRCthIfwMp1tYhGP42KcCOrmvJcEhCVXZ2acXcURhAUUr5WBFxkERHaMDGYh+D+3Wogj4RlXA7YSqCfoCrNG1t88otzkXSlS+wDM6uY5YnuCi3OkWnmWzhJo9nMpgnK60RD3Tzym6UO78qJuUvSJVyGP/PVNHnCVwXrEXaAyHc5AqMdL62Ai5UwqEK5QkNewIuuUztgGiB61h4DUEF98nmvyCH+r/NOUvDpDVMfWqfxkhQOI9UIgjZg7Jkou8UYtXi7LIkWUHIRFRJXJlbsQfkkLC+roENfbYHKIFQN9WkKAMGdzL+3OcigwaxbnL+qZ2PTebztge6O7Atlt1/xl6kVir6paOg6T37TE81KwevOdjPedTairWg8Wr9zEdtDpc+SP+B84+KkNkfJ/SB2uf7UFsR/NZg2ysEUX3JNh5IF0hbHgfQONlFG0yalG1Yiu72wtsouJEuOt0ZX8jSN+l0z2nsWXPmsnNy8fXd5/mMXVjYsXW50/WYGpL2ZIrq9mg6yBjHmF+1yj888cF9cPQ2XPGPmZL2av8BXPHBlGF/JIDkt841Wzf/AgAA//8DAFBLAwQUAAYACAAAACEAxoPBLYgEAACcFgAADQAAAHhsL3N0eWxlcy54bWzUWFtv2zYUfh+w/yDwXdHFkm0ZkgvfBBTohgHJgL3SEmUTpUiDolO7w/57D3WxlEVZPUdoGr9Y5CHP+c6F5EeGH045Mx6JLKjgEXLubGQQnoiU8l2E/nyIzSkyCoV5ipngJEJnUqAP819/CQt1ZuR+T4gyQAUvIrRX6jCzrCLZkxwXd+JAOEgyIXOsoCl3VnGQBKeFnpQzy7XtsZVjylGlYZYn1yjJsfx8PJiJyA9Y0S1lVJ1LXcjIk9nHHRcSbxlAPTkeToyTM5aucZKNkbL3mZ2cJlIUIlN3oNcSWUYT8hxuYAUWTlpNoPk2TY5v2e4T30/yRk2eJckj1elD8zATXBVGIo5cRWgCQHUIZp+5+MJjLYIM16PmYfHVeMQMehxkzcNEMCENBamDyJU9HOekGrHCjG4l1cMynFN2rrpd3VFmux6XU4i97rQ0jgrNPNzqUbUt125tyd02QnH9092twYWkmPWae6K5z4PXa6UdvM5zvKO1v5iMbsLbjYRTqqiiPjDmTj5rzZPFdBEEQ8fYXri+Vwbof2SuTGABtUEZu1QqlGDVMw9hTSsieQxio/5+OB+gJjlsP1Vtgei7o3cSnx3Xv35CIRhNNYrdqlwJdeRaH7cvCawOZF3618B7wZozHi38WIP+l7VWMKC1zSgO4lWPtVYwpG/e2FuP+3y7CAa0Zm+W07XXY60VDGltHXjTaZ+1i2DIvG1iJ+7zbXMRDGltErvxpq9KLoIBrVXHQY+1VtBrrVx2sK1shUyBzDRHoAsruuqah4xkClaWpLu9/lfioNeZUAoO/HmYUrwTHDN9ejUzujOBBAHfiZDaA19pjst6k1gF69VmWe412kht48oZJZ4SzpUTAHiD+8oZlZP9PtbOQugSwti9dvKvrN2YwdVTZvBjHufqYxohoIf6bG8+Ya+rP6tYVQ0dw662SndXrX+TXuOUXQy8hMoDgDUqHxktKgfIUD3bwIcDO2s+pJlO3YI5bWtZVlHbXjC64zmpJsxDoENV09gLSb+CIs2jEpAToJlAphVNOj06HKfs5UB2II/fH2Rgme8tyqN3AhkKuKlluIX9yCjrbaynkg3K03oVfK+o3w77zesQFl8T7uDnCPcXiQ8P5FTtU9fH/u0cGSL2cOf6KWr99cH/0Z7cHH04BZvKd7vBh0xcf2hedUi+fmPRDKSfdlxDD2Drb2bDsdslLUN4+uzoN24sIshCA/PJYfWWCSkpHZC4DlN8whMvjM/QzwER+l0//LFOBW2PlCnKezgi6ExPLess3xSUfsQr+ejFCnifkgwfmXq4CCPUfv9GUnrMYe+uR/1BH4UqVUSo/f6kLwBOeROFrfVTAXwd/o2jpBH6e7OcBOtN7JpTezk1vRHxzcBfrk3fWy3X6ziwXXv1T+cp8RUPieXLJ7BCx5sVDJ4bZe1sDf6+7YtQp1HBLy8bALuLPXDH9sJ3bDMe2Y7pjfHUnI5Hvhn7jrsee8uNH/sd7P6ND4625TjV06UG788UzQmjvMlVk6FuLyQJmv/hhNVkwmqfleffAAAA//8DAFBLAwQUAAYACAAAACEAUi8Sv0oBAABbAgAAEQAIAWRvY1Byb3BzL2NvcmUueG1sIKIEASigAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAhJJRS8MwFIXfBf9DyXubpJ1jhrYDleGDg4ETxbeQ3G3FNg1JtOu/N2232qHgY+4597vnXpIuj1UZfIGxRa0yRCOCAlCiloXaZ+hluwoXKLCOK8nLWkGGWrBomV9fpUIzURvYmFqDcQXYwJOUZUJn6OCcZhhbcYCK28g7lBd3tam480+zx5qLD74HHBMyxxU4LrnjuAOGeiSiE1KKEak/TdkDpMBQQgXKWUwjin+8Dkxl/2zolYmzKlyr/U6nuFO2FIM4uo+2GI1N00RN0sfw+Sl+Wz8996uGhepuJQDlqRRMGOCuNnm3v26PZYonxe6AJbdu7W+9K0DetfnjJsW/q57UBx9wIAMfhQ3Bz8prcv+wXaE8JvE8pDRMyDYm7Iay2e17N/Siv4s2FKrT6H+JcUjolixYQthsNiGeAXmf+/I75N8AAAD//wMAUEsDBBQABgAIAAAAIQAtI+5npwEAAJcDAAAQAAgBZG9jUHJvcHMvYXBwLnhtbCCiBAEooAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKxTTU/cMBC9V+I/uL5wYp2lCFUrxwhBEYe2rNiFHpFrTzYWjh2Nh2i3v75OIpZQqh4qbvPx9Ob5zViebRvPOsDkYij5fFZwBsFE68Km5Hfrq6PPnCXSwWofA5R8B4mfqYMPcomxBSQHiWWKkEpeE7ULIZKpodFpltshd6qIjaac4kbEqnIGLqN5aiCQOC6KUwFbgmDBHrV7Qj4yLjr6X1IbTa8v3a93bRas5Hnbemc05Veqb85gTLEi9mVrwEsxbcqsbgXmCR3tVCHFNJUroz1cZGJVaZ9AipeCvAbdm7bUDpOSHS06MBSRJfcr23bC2U+doJdT8k6j04GyrB42JkPs20SofkR8TDUAJSkyYCwO4RQ7jd2Jmg+AHPwTOHJ91w1YdqvDBt5hRK9xfGue/dqFtSMP6aZaaqS/mHI8NWWQNloyqrxBC8iuhvOZGrG35HCKOPy4RBfoYRz5xrhhF1nfH4q+uvCY7tp1vNQEz0t9XZSrWiPYfAf7pe8L8jrvE31PclH3dtpnzNtGf4L34z9T89NZ8anI1zWpSfHyo9RvAAAA//8DAFBLAwQUAAAACAAQdYFdME9176oBAADlAgAAFAAAAHhsL3NoYXJlZFN0cmluZ3MueG1sdVLBattAEL0X+g+Dzrbl5FCCkRWM66QttKVxQs5raWwN3p1RdkdxBP34jmxIQNDjvpk3b96bLW7fgodXjImEl9nVbJ4BciU18WGZPT3eTW8ySOq4dl4Yl1mPKbstP38qUlIwLqdl1qi2izxPVYPBpZm0yFbZSwxO7RkPeWojujo1iBp8fj2ff8mDI86gko7VdE22Y3rpcP0OlEWistDyYfUDVvebX+vvmy3AX4DfscYIG37pKPZwd5Ypci2LfCBcSN/kBCqwJ+8XoH2LQAzaIJwaUgTzA54OjU53vkOIckoTaKk6ghv2UNhHCef+Okpby4knUKNHow7gIWIP+OZC68/kyYAyJPd6Ge1UXdUYSGlY4Sz+3FgYq7adwbbbBVK1hK3Z0r74qAUTsKhFwnuKYajJ2alEiJgw2vCkUh1nY7NrCa0kUjvhuPSnc6yk/Rh/MpNj7MGuF49pDG8uPhe22LsMsAsXq0kj8kGbMWurkdr/zQJh38P0I1LLyWIcdz834jE56/9KpkO7Ti0L2cM9Mkaq4CfWVBFbcMO/2BJXCNfzq5uPQbl90/IfUEsBAhQAFAAGAAgAAAAhAGLunWheAQAAkAQAABMAAAAAAAAAAAAAAAAAAAAAAFtDb250ZW50X1R5cGVzXS54bWxQSwECFAAUAAYACAAAACEAtVUwI/QAAABMAgAACwAAAAAAAAAAAAAAAACXAwAAX3JlbHMvLnJlbHNQSwECFAAUAAYACAAAACEAIfPjKdMCAACaBgAADwAAAAAAAAAAAAAAAAC8BgAAeGwvd29ya2Jvb2sueG1sUEsBAhQAFAAGAAgAAAAhAIE+lJfzAAAAugIAABoAAAAAAAAAAAAAAAAAvAkAAHhsL19yZWxzL3dvcmtib29rLnhtbC5yZWxzUEsBAhQAFAAGAAgAAAAhAI/ZSj6kBgAAsR0AABgAAAAAAAAAAAAAAAAA7wsAAHhsL3dvcmtzaGVldHMvc2hlZXQxLnhtbFBLAQIUABQABgAIAAAAIQDppiW4ZgYAAFMbAAATAAAAAAAAAAAAAAAAAMkSAAB4bC90aGVtZS90aGVtZTEueG1sUEsBAhQAFAAGAAgAAAAhAMaDwS2IBAAAnBYAAA0AAAAAAAAAAAAAAAAAYBkAAHhsL3N0eWxlcy54bWxQSwECFAAUAAYACAAAACEAUi8Sv0oBAABbAgAAEQAAAAAAAAAAAAAAAAATHgAAZG9jUHJvcHMvY29yZS54bWxQSwECFAAUAAYACAAAACEALSPuZ6cBAACXAwAAEAAAAAAAAAAAAAAAAACUIAAAZG9jUHJvcHMvYXBwLnhtbFBLAQIUABQAAAAIABB1gV0wT3XvqgEAAOUCAAAUAAAAAAAAAAAAAAAAAHEjAAB4bC9zaGFyZWRTdHJpbmdzLnhtbFBLBQYAAAAACgAKAIACAABNJQAAAAA=';
  const EMBEDDED_ORDER_SHEET_XML_BASE64 = 'PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9InllcyI/Pg0KPHdvcmtzaGVldCB4bWxucz0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL3NwcmVhZHNoZWV0bWwvMjAwNi9tYWluIiB4bWxuczpyPSJodHRwOi8vc2NoZW1hcy5vcGVueG1sZm9ybWF0cy5vcmcvb2ZmaWNlRG9jdW1lbnQvMjAwNi9yZWxhdGlvbnNoaXBzIiB4bWxuczptYz0iaHR0cDovL3NjaGVtYXMub3BlbnhtbGZvcm1hdHMub3JnL21hcmt1cC1jb21wYXRpYmlsaXR5LzIwMDYiIG1jOklnbm9yYWJsZT0ieDE0YWMgeHIgeHIyIHhyMyIgeG1sbnM6eDE0YWM9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3NwcmVhZHNoZWV0bWwvMjAwOS85L2FjIiB4bWxuczp4cj0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvc3ByZWFkc2hlZXRtbC8yMDE0L3JldmlzaW9uIiB4bWxuczp4cjI9Imh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vb2ZmaWNlL3NwcmVhZHNoZWV0bWwvMjAxNS9yZXZpc2lvbjIiIHhtbG5zOnhyMz0iaHR0cDovL3NjaGVtYXMubWljcm9zb2Z0LmNvbS9vZmZpY2Uvc3ByZWFkc2hlZXRtbC8yMDE2L3JldmlzaW9uMyIgeHI6dWlkPSJ7MDAwMDAwMDAtMDAwMS0wMDAwLTAwMDAtMDAwMDAwMDAwMDAwfSI+PHNoZWV0UHI+PHRhYkNvbG9yIHJnYj0iRkYxNDY0RDYiLz48cGFnZVNldFVwUHIgZml0VG9QYWdlPSIxIi8+PC9zaGVldFByPjxkaW1lbnNpb24gcmVmPSJBMTpEMzYiLz48c2hlZXRWaWV3cz48c2hlZXRWaWV3IHNob3dHcmlkTGluZXM9IjAiIHRhYlNlbGVjdGVkPSIxIiB3b3JrYm9va1ZpZXdJZD0iMCI+PHBhbmUgeVNwbGl0PSI1IiB0b3BMZWZ0Q2VsbD0iQTI2IiBhY3RpdmVQYW5lPSJib3R0b21MZWZ0IiBzdGF0ZT0iZnJvemVuIi8+PHNlbGVjdGlvbiBwYW5lPSJib3R0b21MZWZ0IiBhY3RpdmVDZWxsPSJBMiIgc3FyZWY9IkEyOkQyIi8+PC9zaGVldFZpZXc+PC9zaGVldFZpZXdzPjxzaGVldEZvcm1hdFByIGRlZmF1bHRSb3dIZWlnaHQ9IjE0LjUiIHgxNGFjOmR5RGVzY2VudD0iMC4zNSIvPjxjb2xzPjxjb2wgbWluPSIxIiBtYXg9IjEiIHdpZHRoPSI1MiIgY3VzdG9tV2lkdGg9IjEiLz48Y29sIG1pbj0iMiIgbWF4PSIyIiB3aWR0aD0iMTgiIGN1c3RvbVdpZHRoPSIxIi8+PGNvbCBtaW49IjMiIG1heD0iMyIgd2lkdGg9IjIwIiBjdXN0b21XaWR0aD0iMSIvPjxjb2wgbWluPSI0IiBtYXg9IjQiIHdpZHRoPSI0NCIgY3VzdG9tV2lkdGg9IjEiLz48L2NvbHM+PHNoZWV0RGF0YT48cm93IHI9IjEiIHNwYW5zPSIxOjQiIGh0PSI0NiIgY3VzdG9tSGVpZ2h0PSIxIiB4MTRhYzpkeURlc2NlbnQ9IjAuMzUiPjxjIHI9IkExIiBzPSIxMSIgdD0icyI+PHY+MDwvdj48L2M+PGMgcj0iQjEiIHM9IjEyIi8+PGMgcj0iQzEiIHM9IjEyIi8+PGMgcj0iRDEiIHM9IjEyIi8+PC9yb3c+PHJvdyByPSIyIiBzcGFucz0iMTo0IiBodD0iMjQiIGN1c3RvbUhlaWdodD0iMSIgeDE0YWM6ZHlEZXNjZW50PSIwLjM1Ij48YyByPSJBMiIgcz0iMTQiIHQ9InMiPjx2Pjk8L3Y+PC9jPjxjIHI9IkIyIiBzPSIxMiIvPjxjIHI9IkMyIiBzPSIxMiIvPjxjIHI9IkQyIiBzPSIxMiIvPjwvcm93Pjxyb3cgcj0iMyIgc3BhbnM9IjE6NCIgaHQ9IjQyIiBjdXN0b21IZWlnaHQ9IjEiIHgxNGFjOmR5RGVzY2VudD0iMC4zNSI+PGMgcj0iQTMiIHM9IjEzIiB0PSJzIj48dj4xPC92PjwvYz48YyByPSJCMyIgcz0iMTIiLz48YyByPSJDMyIgcz0iMTIiLz48YyByPSJEMyIgcz0iMTIiLz48L3Jvdz48cm93IHI9IjQiIHNwYW5zPSIxOjQiIGh0PSI4IiBjdXN0b21IZWlnaHQ9IjEiIHgxNGFjOmR5RGVzY2VudD0iMC4zNSIvPjxyb3cgcj0iNSIgc3BhbnM9IjE6NCIgaHQ9IjM0IiBjdXN0b21IZWlnaHQ9IjEiIHgxNGFjOmR5RGVzY2VudD0iMC4zNSI+PGMgcj0iQTUiIHM9IjEiIHQ9InMiPjx2PjI8L3Y+PC9jPjxjIHI9IkI1IiBzPSIyIiB0PSJzIj48dj4zPC92PjwvYz48YyByPSJDNSIgcz0iMyIgdD0icyI+PHY+NDwvdj48L2M+PGMgcj0iRDUiIHM9IjQiIHQ9InMiPjx2PjU8L3Y+PC9jPjwvcm93Pjxyb3cgcj0iNiIgc3BhbnM9IjE6NCIgaHQ9IjI4IiBjdXN0b21IZWlnaHQ9IjEiIHgxNGFjOmR5RGVzY2VudD0iMC4zNSI+PGMgcj0iQTYiIHM9IjUiIHQ9InMiPjx2PjY8L3Y+PC9jPjxjIHI9IkI2IiBzPSI2Ij48dj4xMDwvdj48L2M+PGMgcj0iQzYiIHM9IjYiIHQ9InMiPjx2Pjc8L3Y+PC9jPjxjIHI9IkQ2IiBzPSI1IiB0PSJzIj48dj44PC92PjwvYz48L3Jvdz48cm93IHI9IjciIHNwYW5zPSIxOjQiIGh0PSIyOCIgY3VzdG9tSGVpZ2h0PSIxIiB4MTRhYzpkeURlc2NlbnQ9IjAuMzUiPjxjIHI9IkE3IiBzPSI3Ii8+PGMgcj0iQjciIHM9IjgiLz48YyByPSJDNyIgcz0iOCIvPjxjIHI9IkQ3IiBzPSI3Ii8+PC9yb3c+PHJvdyByPSI4IiBzcGFucz0iMTo0IiBodD0iMjgiIGN1c3RvbUhlaWdodD0iMSIgeDE0YWM6ZHlEZXNjZW50PSIwLjM1Ij48YyByPSJBOCIgcz0iOSIvPjxjIHI9IkI4IiBzPSIxMCIvPjxjIHI9IkM4IiBzPSIxMCIvPjxjIHI9IkQ4IiBzPSI5Ii8+PC9yb3c+PHJvdyByPSI5IiBzcGFucz0iMTo0IiBodD0iMjgiIGN1c3RvbUhlaWdodD0iMSIgeDE0YWM6ZHlEZXNjZW50PSIwLjM1Ij48YyByPSJBOSIgcz0iNyIvPjxjIHI9IkI5IiBzPSI4Ii8+PGMgcj0iQzkiIHM9IjgiLz48YyByPSJEOSIgcz0iNyIvPjwvcm93Pjxyb3cgcj0iMTAiIHNwYW5zPSIxOjQiIGh0PSIyOCIgY3VzdG9tSGVpZ2h0PSIxIiB4MTRhYzpkeURlc2NlbnQ9IjAuMzUiPjxjIHI9IkExMCIgcz0iOSIvPjxjIHI9IkIxMCIgcz0iMTAiLz48YyByPSJDMTAiIHM9IjEwIi8+PGMgcj0iRDEwIiBzPSI5Ii8+PC9yb3c+PHJvdyByPSIxMSIgc3BhbnM9IjE6NCIgaHQ9IjI4IiBjdXN0b21IZWlnaHQ9IjEiIHgxNGFjOmR5RGVzY2VudD0iMC4zNSI+PGMgcj0iQTExIiBzPSI3Ii8+PGMgcj0iQjExIiBzPSI4Ii8+PGMgcj0iQzExIiBzPSI4Ii8+PGMgcj0iRDExIiBzPSI3Ii8+PC9yb3c+PHJvdyByPSIxMiIgc3BhbnM9IjE6NCIgaHQ9IjI4IiBjdXN0b21IZWlnaHQ9IjEiIHgxNGFjOmR5RGVzY2VudD0iMC4zNSI+PGMgcj0iQTEyIiBzPSI5Ii8+PGMgcj0iQjEyIiBzPSIxMCIvPjxjIHI9IkMxMiIgcz0iMTAiLz48YyByPSJEMTIiIHM9IjkiLz48L3Jvdz48cm93IHI9IjEzIiBzcGFucz0iMTo0IiBodD0iMjgiIGN1c3RvbUhlaWdodD0iMSIgeDE0YWM6ZHlEZXNjZW50PSIwLjM1Ij48YyByPSJBMTMiIHM9IjciLz48YyByPSJCMTMiIHM9IjgiLz48YyByPSJDMTMiIHM9IjgiLz48YyByPSJEMTMiIHM9IjciLz48L3Jvdz48cm93IHI9IjE0IiBzcGFucz0iMTo0IiBodD0iMjgiIGN1c3RvbUhlaWdodD0iMSIgeDE0YWM6ZHlEZXNjZW50PSIwLjM1Ij48YyByPSJBMTQiIHM9IjkiLz48YyByPSJCMTQiIHM9IjEwIi8+PGMgcj0iQzE0IiBzPSIxMCIvPjxjIHI9IkQxNCIgcz0iOSIvPjwvcm93Pjxyb3cgcj0iMTUiIHNwYW5zPSIxOjQiIGh0PSIyOCIgY3VzdG9tSGVpZ2h0PSIxIiB4MTRhYzpkeURlc2NlbnQ9IjAuMzUiPjxjIHI9IkExNSIgcz0iNyIvPjxjIHI9IkIxNSIgcz0iOCIvPjxjIHI9IkMxNSIgcz0iOCIvPjxjIHI9IkQxNSIgcz0iNyIvPjwvcm93Pjxyb3cgcj0iMTYiIHNwYW5zPSIxOjQiIGh0PSIyOCIgY3VzdG9tSGVpZ2h0PSIxIiB4MTRhYzpkeURlc2NlbnQ9IjAuMzUiPjxjIHI9IkExNiIgcz0iOSIvPjxjIHI9IkIxNiIgcz0iMTAiLz48YyByPSJDMTYiIHM9IjEwIi8+PGMgcj0iRDE2IiBzPSI5Ii8+PC9yb3c+PHJvdyByPSIxNyIgc3BhbnM9IjE6NCIgaHQ9IjI4IiBjdXN0b21IZWlnaHQ9IjEiIHgxNGFjOmR5RGVzY2VudD0iMC4zNSI+PGMgcj0iQTE3IiBzPSI3Ii8+PGMgcj0iQjE3IiBzPSI4Ii8+PGMgcj0iQzE3IiBzPSI4Ii8+PGMgcj0iRDE3IiBzPSI3Ii8+PC9yb3c+PHJvdyByPSIxOCIgc3BhbnM9IjE6NCIgaHQ9IjI4IiBjdXN0b21IZWlnaHQ9IjEiIHgxNGFjOmR5RGVzY2VudD0iMC4zNSI+PGMgcj0iQTE4IiBzPSI5Ii8+PGMgcj0iQjE4IiBzPSIxMCIvPjxjIHI9IkMxOCIgcz0iMTAiLz48YyByPSJEMTgiIHM9IjkiLz48L3Jvdz48cm93IHI9IjE5IiBzcGFucz0iMTo0IiBodD0iMjgiIGN1c3RvbUhlaWdodD0iMSIgeDE0YWM6ZHlEZXNjZW50PSIwLjM1Ij48YyByPSJBMTkiIHM9IjciLz48YyByPSJCMTkiIHM9IjgiLz48YyByPSJDMTkiIHM9IjgiLz48YyByPSJEMTkiIHM9IjciLz48L3Jvdz48cm93IHI9IjIwIiBzcGFucz0iMTo0IiBodD0iMjgiIGN1c3RvbUhlaWdodD0iMSIgeDE0YWM6ZHlEZXNjZW50PSIwLjM1Ij48YyByPSJBMjAiIHM9IjkiLz48YyByPSJCMjAiIHM9IjEwIi8+PGMgcj0iQzIwIiBzPSIxMCIvPjxjIHI9IkQyMCIgcz0iOSIvPjwvcm93Pjxyb3cgcj0iMjEiIHNwYW5zPSIxOjQiIGh0PSIyOCIgY3VzdG9tSGVpZ2h0PSIxIiB4MTRhYzpkeURlc2NlbnQ9IjAuMzUiPjxjIHI9IkEyMSIgcz0iNyIvPjxjIHI9IkIyMSIgcz0iOCIvPjxjIHI9IkMyMSIgcz0iOCIvPjxjIHI9IkQyMSIgcz0iNyIvPjwvcm93Pjxyb3cgcj0iMjIiIHNwYW5zPSIxOjQiIGh0PSIyOCIgY3VzdG9tSGVpZ2h0PSIxIiB4MTRhYzpkeURlc2NlbnQ9IjAuMzUiPjxjIHI9IkEyMiIgcz0iOSIvPjxjIHI9IkIyMiIgcz0iMTAiLz48YyByPSJDMjIiIHM9IjEwIi8+PGMgcj0iRDIyIiBzPSI5Ii8+PC9yb3c+PHJvdyByPSIyMyIgc3BhbnM9IjE6NCIgaHQ9IjI4IiBjdXN0b21IZWlnaHQ9IjEiIHgxNGFjOmR5RGVzY2VudD0iMC4zNSI+PGMgcj0iQTIzIiBzPSI3Ii8+PGMgcj0iQjIzIiBzPSI4Ii8+PGMgcj0iQzIzIiBzPSI4Ii8+PGMgcj0iRDIzIiBzPSI3Ii8+PC9yb3c+PHJvdyByPSIyNCIgc3BhbnM9IjE6NCIgaHQ9IjI4IiBjdXN0b21IZWlnaHQ9IjEiIHgxNGFjOmR5RGVzY2VudD0iMC4zNSI+PGMgcj0iQTI0IiBzPSI5Ii8+PGMgcj0iQjI0IiBzPSIxMCIvPjxjIHI9IkMyNCIgcz0iMTAiLz48YyByPSJEMjQiIHM9IjkiLz48L3Jvdz48cm93IHI9IjI1IiBzcGFucz0iMTo0IiBodD0iMjgiIGN1c3RvbUhlaWdodD0iMSIgeDE0YWM6ZHlEZXNjZW50PSIwLjM1Ij48YyByPSJBMjUiIHM9IjciLz48YyByPSJCMjUiIHM9IjgiLz48YyByPSJDMjUiIHM9IjgiLz48YyByPSJEMjUiIHM9IjciLz48L3Jvdz48cm93IHI9IjI2IiBzcGFucz0iMTo0IiBodD0iMjgiIGN1c3RvbUhlaWdodD0iMSIgeDE0YWM6ZHlEZXNjZW50PSIwLjM1Ij48YyByPSJBMjYiIHM9IjkiLz48YyByPSJCMjYiIHM9IjEwIi8+PGMgcj0iQzI2IiBzPSIxMCIvPjxjIHI9IkQyNiIgcz0iOSIvPjwvcm93Pjxyb3cgcj0iMjciIHNwYW5zPSIxOjQiIGh0PSIyOCIgY3VzdG9tSGVpZ2h0PSIxIiB4MTRhYzpkeURlc2NlbnQ9IjAuMzUiPjxjIHI9IkEyNyIgcz0iNyIvPjxjIHI9IkIyNyIgcz0iOCIvPjxjIHI9IkMyNyIgcz0iOCIvPjxjIHI9IkQyNyIgcz0iNyIvPjwvcm93Pjxyb3cgcj0iMjgiIHNwYW5zPSIxOjQiIGh0PSIyOCIgY3VzdG9tSGVpZ2h0PSIxIiB4MTRhYzpkeURlc2NlbnQ9IjAuMzUiPjxjIHI9IkEyOCIgcz0iOSIvPjxjIHI9IkIyOCIgcz0iMTAiLz48YyByPSJDMjgiIHM9IjEwIi8+PGMgcj0iRDI4IiBzPSI5Ii8+PC9yb3c+PHJvdyByPSIyOSIgc3BhbnM9IjE6NCIgaHQ9IjI4IiBjdXN0b21IZWlnaHQ9IjEiIHgxNGFjOmR5RGVzY2VudD0iMC4zNSI+PGMgcj0iQTI5IiBzPSI3Ii8+PGMgcj0iQjI5IiBzPSI4Ii8+PGMgcj0iQzI5IiBzPSI4Ii8+PGMgcj0iRDI5IiBzPSI3Ii8+PC9yb3c+PHJvdyByPSIzMCIgc3BhbnM9IjE6NCIgaHQ9IjI4IiBjdXN0b21IZWlnaHQ9IjEiIHgxNGFjOmR5RGVzY2VudD0iMC4zNSI+PGMgcj0iQTMwIiBzPSI5Ii8+PGMgcj0iQjMwIiBzPSIxMCIvPjxjIHI9IkMzMCIgcz0iMTAiLz48YyByPSJEMzAiIHM9IjkiLz48L3Jvdz48cm93IHI9IjMxIiBzcGFucz0iMTo0IiBodD0iMjgiIGN1c3RvbUhlaWdodD0iMSIgeDE0YWM6ZHlEZXNjZW50PSIwLjM1Ij48YyByPSJBMzEiIHM9IjciLz48YyByPSJCMzEiIHM9IjgiLz48YyByPSJDMzEiIHM9IjgiLz48YyByPSJEMzEiIHM9IjciLz48L3Jvdz48cm93IHI9IjMyIiBzcGFucz0iMTo0IiBodD0iMjgiIGN1c3RvbUhlaWdodD0iMSIgeDE0YWM6ZHlEZXNjZW50PSIwLjM1Ij48YyByPSJBMzIiIHM9IjkiLz48YyByPSJCMzIiIHM9IjEwIi8+PGMgcj0iQzMyIiBzPSIxMCIvPjxjIHI9IkQzMiIgcz0iOSIvPjwvcm93Pjxyb3cgcj0iMzMiIHNwYW5zPSIxOjQiIGh0PSIyOCIgY3VzdG9tSGVpZ2h0PSIxIiB4MTRhYzpkeURlc2NlbnQ9IjAuMzUiPjxjIHI9IkEzMyIgcz0iNyIvPjxjIHI9IkIzMyIgcz0iOCIvPjxjIHI9IkMzMyIgcz0iOCIvPjxjIHI9IkQzMyIgcz0iNyIvPjwvcm93Pjxyb3cgcj0iMzQiIHNwYW5zPSIxOjQiIGh0PSIyOCIgY3VzdG9tSGVpZ2h0PSIxIiB4MTRhYzpkeURlc2NlbnQ9IjAuMzUiPjxjIHI9IkEzNCIgcz0iOSIvPjxjIHI9IkIzNCIgcz0iMTAiLz48YyByPSJDMzQiIHM9IjEwIi8+PGMgcj0iRDM0IiBzPSI5Ii8+PC9yb3c+PHJvdyByPSIzNSIgc3BhbnM9IjE6NCIgaHQ9IjI4IiBjdXN0b21IZWlnaHQ9IjEiIHgxNGFjOmR5RGVzY2VudD0iMC4zNSI+PGMgcj0iQTM1IiBzPSI3Ii8+PGMgcj0iQjM1IiBzPSI4Ii8+PGMgcj0iQzM1IiBzPSI4Ii8+PGMgcj0iRDM1IiBzPSI3Ii8+PC9yb3c+PHJvdyByPSIzNiIgc3BhbnM9IjE6NCIgaHQ9IjI4IiBjdXN0b21IZWlnaHQ9IjEiIHgxNGFjOmR5RGVzY2VudD0iMC4zNSI+PGMgcj0iQTM2IiBzPSI5Ii8+PGMgcj0iQjM2IiBzPSIxMCIvPjxjIHI9IkMzNiIgcz0iMTAiLz48YyByPSJEMzYiIHM9IjkiLz48L3Jvdz48L3NoZWV0RGF0YT48bWVyZ2VDZWxscyBjb3VudD0iMyI+PG1lcmdlQ2VsbCByZWY9IkExOkQxIi8+PG1lcmdlQ2VsbCByZWY9IkEzOkQzIi8+PG1lcmdlQ2VsbCByZWY9IkEyOkQyIi8+PC9tZXJnZUNlbGxzPjxkYXRhVmFsaWRhdGlvbnMgY291bnQ9IjIiPjxkYXRhVmFsaWRhdGlvbiB0eXBlPSJsaXN0IiBhbGxvd0JsYW5rPSIxIiBzaG93RXJyb3JNZXNzYWdlPSIxIiBlcnJvclRpdGxlPSJVbml0IiBlcnJvcj0iQ2hvb3NlIFN0cmlwcywgUGllY2VzIG9yIEJveGVzLiIgc3FyZWY9IkM2OkMzNiIgeHI6dWlkPSJ7MDAwMDAwMDAtMDAwMi0wMDAwLTAwMDAtMDAwMDAwMDAwMDAwfSI+PGZvcm11bGExPiJTdHJpcHMsUGllY2VzLEJveGVzIjwvZm9ybXVsYTE+PC9kYXRhVmFsaWRhdGlvbj48ZGF0YVZhbGlkYXRpb24gdHlwZT0id2hvbGUiIG9wZXJhdG9yPSJncmVhdGVyVGhhbiIgYWxsb3dCbGFuaz0iMSIgc2hvd0Vycm9yTWVzc2FnZT0iMSIgZXJyb3JUaXRsZT0iUXVhbnRpdHkiIGVycm9yPSJFbnRlciBhIHdob2xlIG51bWJlciBncmVhdGVyIHRoYW4gMC4iIHNxcmVmPSJCNjpCMzYiIHhyOnVpZD0iezAwMDAwMDAwLTAwMDItMDAwMC0wMDAwLTAwMDAwMTAwMDAwMH0iPjxmb3JtdWxhMT4wPC9mb3JtdWxhMT48L2RhdGFWYWxpZGF0aW9uPjwvZGF0YVZhbGlkYXRpb25zPjxwYWdlTWFyZ2lucyBsZWZ0PSIwLjc1IiByaWdodD0iMC43NSIgdG9wPSIxIiBib3R0b209IjEiIGhlYWRlcj0iMC41IiBmb290ZXI9IjAuNSIvPjxwYWdlU2V0dXAgZml0VG9IZWlnaHQ9IjAiIG9yaWVudGF0aW9uPSJsYW5kc2NhcGUiLz48L3dvcmtzaGVldD4=';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileVideoQuery = window.matchMedia('(max-width: 768px), (orientation: portrait)');
  const rootEl = document.documentElement;
  const introOverlay = document.getElementById('raj-intro');
  let skipIntroOnReturn = false;
  try {
    skipIntroOnReturn = window.sessionStorage.getItem('rajSkipIntroOnce') === '1';
    window.sessionStorage.removeItem('rajSkipIntroOnce');
  } catch (_) {}
  if (skipIntroOnReturn && introOverlay) introOverlay.remove();
  let introHasFinished = !introOverlay || skipIntroOnReturn;

  // Keep the website content accessible behind the opening brand introduction.
  rootEl.classList.add('loaded');

  /* ----------------------------------------------------------------------
     Footer Year
     ---------------------------------------------------------------------- */
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ----------------------------------------------------------------------
     Fixed Background Video (Desktop / Mobile Switching Without Dual Load)
     ---------------------------------------------------------------------- */
  const bgStage = document.getElementById('bg-stage');
  const bgVideo = document.getElementById('bg-video');
  let currentVideoSrc = '';
  let pendingPlaybackTime = 0;

  if (bgVideo) {
    bgVideo.addEventListener('loadedmetadata', function () {
      const timeToRestore = pendingPlaybackTime;
      pendingPlaybackTime = 0;

      if (timeToRestore > 0 && Number.isFinite(bgVideo.duration) && bgVideo.duration > 0) {
        try {
          bgVideo.currentTime = timeToRestore % bgVideo.duration;
        } catch (_) {
          /* Ignore seek restrictions while a source initializes. */
        }
      }
    });
  }

  function selectVideoSource() {
    return mobileVideoQuery.matches ? CONFIG.mobileVideo : CONFIG.desktopVideo;
  }

  function syncVideoSource() {
    if (!bgVideo || prefersReducedMotion) return;

    const nextSrc = selectVideoSource();

    // Load the video while the logo intro is visible, but do not play it yet.
    if (nextSrc !== currentVideoSrc) {
      pendingPlaybackTime = Number.isFinite(bgVideo.currentTime) ? bgVideo.currentTime : 0;
      currentVideoSrc = nextSrc;
      bgVideo.src = nextSrc;
      bgVideo.load();
    }

    // Playback is released only after the logo introduction has finished.
    if (!introHasFinished) return;

    const playPromise = bgVideo.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(function () {
        /* Existing video fallback remains visible when autoplay is blocked. */
      });
    }
  }

  if (bgVideo && bgStage) {
    bgVideo.addEventListener('playing', function () {
      bgStage.classList.add('is-playing');
    });
    bgVideo.addEventListener('error', function () {
      bgStage.classList.remove('is-playing');
    });

    if (!prefersReducedMotion) {
      syncVideoSource();

      const handleVideoQueryChange = function () {
        syncVideoSource();
        scheduleScrollFrame();
      };

      if (typeof mobileVideoQuery.addEventListener === 'function') {
        mobileVideoQuery.addEventListener('change', handleVideoQueryChange);
      } else if (typeof mobileVideoQuery.addListener === 'function') {
        mobileVideoQuery.addListener(handleVideoQueryChange);
      }

      document.addEventListener('visibilitychange', function () {
        if (introHasFinished && !document.hidden && bgVideo.paused) {
          const resumePromise = bgVideo.play();
          if (resumePromise && typeof resumePromise.catch === 'function') {
            resumePromise.catch(function () {});
          }
        }
      });
    }
  }

  /* ----------------------------------------------------------------------
     Raj Agencies Logo Introduction
     ---------------------------------------------------------------------- */

  if (introOverlay) {
    let introFinished = false;
    let exitFallback = null;

    const completeIntro = function () {
      if (introFinished) return;

      introFinished = true;

      if (exitFallback !== null) {
        window.clearTimeout(exitFallback);
      }

      if (introOverlay.isConnected) {
        introOverlay.remove();
      }
    };

    const dismissIntro = function () {
      if (
        introFinished ||
        !introOverlay.isConnected ||
        introOverlay.classList.contains('is-leaving')
      ) {
        return;
      }

      // Start the video underneath the still-visible overlay.
      // This prevents a blank screen between the intro and video.
      introHasFinished = true;

      if (!prefersReducedMotion) {
        syncVideoSource();
      }

      // Ensure the browser has painted the entrance state before
      // starting the exit transition.
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          if (introFinished || !introOverlay.isConnected) return;

          const handleIntroTransition = function (event) {
            if (
              event.target === introOverlay &&
              event.propertyName === 'opacity'
            ) {
              introOverlay.removeEventListener(
                'transitionend',
                handleIntroTransition
              );

              completeIntro();
            }
          };

          introOverlay.addEventListener(
            'transitionend',
            handleIntroTransition
          );

          introOverlay.classList.add('is-leaving');

          // Fallback is longer than the 1400ms normal transition.
          exitFallback = window.setTimeout(
            completeIntro,
            prefersReducedMotion ? 850 : 1800
          );
        });
      });
    };

    // Trigger entrance only after the initial page paint.
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        if (!introOverlay.isConnected) return;

        introOverlay.classList.add('is-entering');

        // Allow the logo, company name and tagline to finish appearing.
        window.setTimeout(
          dismissIntro,
          prefersReducedMotion ? 2200 : 2500
        );
      });
    });
  } else {
    introHasFinished = true;
  }
  /* ----------------------------------------------------------------------
     Responsive Mobile Navigation & Keyboard Support
     ---------------------------------------------------------------------- */
  const siteHeader = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  function setMenuOpen(isOpen) {
    if (!siteHeader || !navToggle || !mobileMenu) return;
    siteHeader.classList.toggle('is-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    mobileMenu.hidden = !isOpen;
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', function () {
      setMenuOpen(mobileMenu.hidden);
    });

    mobileMenu.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !mobileMenu.hidden) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (!mobileMenu.hidden && siteHeader && !siteHeader.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const closeMenuOnDesktop = function (event) {
      if (event.matches) setMenuOpen(false);
    };

    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', closeMenuOnDesktop);
    } else if (typeof desktopQuery.addListener === 'function') {
      desktopQuery.addListener(closeMenuOnDesktop);
    }
  }

  /* ----------------------------------------------------------------------
     Unified Scroll & Resize Controller
     (Header Elevation, FAQ Nav Boundary, Scroll Progress & Process Flow)
     ---------------------------------------------------------------------- */
  const faqSection = document.getElementById('faqs');
  const progressBar = document.querySelector('.scroll-progress');
  const processSection = document.getElementById('our-process');
  const flowLineEl = document.getElementById('flow-line');
  const processSteps = Array.prototype.slice.call(document.querySelectorAll('.process-step'));

  let scrollFramePending = false;
  let lastScrolled = null;
  let maxScroll = 0;
  let lastLitStep = -2;

  function measureMaxScroll() {
    maxScroll = rootEl.scrollHeight - window.innerHeight;
  }

  function runScrollFrame() {
    scrollFramePending = false;
    const scrollY = window.scrollY || window.pageYOffset || 0;

    // Header elevation state
    const scrolled = scrollY > 24;
    if (scrolled !== lastScrolled) {
      lastScrolled = scrolled;
      if (siteHeader) siteHeader.classList.toggle('is-scrolled', scrolled);
    }

    // Hide fixed navigation once FAQ section reaches the bottom of the header
    if (siteHeader && faqSection) {
      const headerHeight = siteHeader.getBoundingClientRect().height;
      const faqTop = faqSection.getBoundingClientRect().top;
      const hideNavigation = faqTop <= headerHeight;

      siteHeader.classList.toggle('is-after-faq', hideNavigation);
      if (hideNavigation && mobileMenu && !mobileMenu.hidden) {
        setMenuOpen(false);
      }
    }

    // Top scroll progress bar
    if (progressBar) {
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }

    // Distribution process flow line and active stage lighting
    if (processSection) {
      const rect = processSection.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (window.innerHeight * 0.8 - rect.top) / (rect.height * 0.8)));
      if (flowLineEl) {
        flowLineEl.style.strokeDashoffset = (1 - (prefersReducedMotion ? 1 : progress)).toFixed(3);
      }
      if (processSteps.length) {
        const lit = progress > 0.02 ? Math.round(progress * (processSteps.length - 1)) : -1;
        if (lit !== lastLitStep) {
          lastLitStep = lit;
          processSteps.forEach(function (step, idx) {
            step.classList.toggle('is-lit', idx <= lit);
          });
        }
      }
    }
  }

  function scheduleScrollFrame() {
    if (scrollFramePending) return;
    scrollFramePending = true;
    window.requestAnimationFrame(runScrollFrame);
  }

  window.addEventListener('scroll', scheduleScrollFrame, { passive: true });
  window.addEventListener('resize', function () {
    measureMaxScroll();
    scheduleScrollFrame();
  }, { passive: true });
  window.addEventListener('load', function () {
    measureMaxScroll();
    scheduleScrollFrame();
  });

  if (faqSection && 'ResizeObserver' in window) {
    const faqResizeObserver = new ResizeObserver(function () {
      measureMaxScroll();
      scheduleScrollFrame();
    });
    faqResizeObserver.observe(faqSection);
  }

  measureMaxScroll();
  runScrollFrame();

  // Allow keyboard focus or hover to highlight individual process stages
  processSteps.forEach(function (step) {
    step.setAttribute('tabindex', '0');
    step.addEventListener('mouseenter', function () {
      step.classList.add('is-lit');
    });
    step.addEventListener('focus', function () {
      step.classList.add('is-lit');
    });
  });

  /* ----------------------------------------------------------------------
     Active Section Highlighting
     ---------------------------------------------------------------------- */
  const sectionIds = ['top', 'about', 'product-range', 'why-raj-agencies', 'our-process', 'contact'];
  const navLinkMap = new Map();
  sectionIds.forEach(function (id) {
    navLinkMap.set(id, document.querySelectorAll('[data-nav="' + id + '"]'));
  });

  function setActiveNav(activeId) {
    navLinkMap.forEach(function (links, id) {
      links.forEach(function (link) {
        if (id === activeId) {
          link.setAttribute('aria-current', 'true');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    });
  }

  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    sectionIds.forEach(function (id) {
      const el = document.getElementById(id);
      if (el) navObserver.observe(el);
    });
  }

  /* ----------------------------------------------------------------------
     Scroll Reveal & Panel Sequencing
     ---------------------------------------------------------------------- */
  const mainSections = document.querySelectorAll('body > main#main-content > section');
  mainSections.forEach(function (section) {
    let idx = 0;
    section.querySelectorAll('.reveal').forEach(function (el) {
      if (!el.style.getPropertyValue('--delay')) {
        el.style.setProperty('--delay', String(idx));
      }
      idx = Math.min(idx + 1, 6);
    });
  });

  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add('is-visible');
          revealObserver.unobserve(el);
          const delay = parseFloat(el.style.getPropertyValue('--delay')) || 0;
          setTimeout(function () {
            el.style.transitionDelay = '0s';
          }, 1500 + delay * 110);
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ----------------------------------------------------------------------
     Order Enquiry Form, Validation, WhatsApp & Excel Workbook Generation
     ---------------------------------------------------------------------- */
  const orderForm = document.getElementById('order-enquiry-form');
  const orderRowsContainer = document.getElementById('order-rows');
  const addRowBtn = document.getElementById('add-row-btn');
  const downloadFormatBtn = document.getElementById('download-order-format-btn');
  const footerDownloadFormatBtn = document.getElementById('footer-download-order-format-btn');
  const copyEnquiryBtn = document.getElementById('copy-enquiry-btn');
  const businessNameInput = document.getElementById('business-name');
  if (businessNameInput && window.RajCart && typeof window.RajCart.getBusinessName === 'function') {
    const savedBusinessName = window.RajCart.getBusinessName();
    if (savedBusinessName && !businessNameInput.value) {
      businessNameInput.value = savedBusinessName;
    }
    businessNameInput.addEventListener('input', function () {
      window.RajCart.setBusinessName(businessNameInput.value);
    });
  }
  const orderBanner = document.getElementById('order-banner');
  const orderLiveRegion = document.getElementById('order-live-region');

  const ALLOWED_UNITS = ['Strips', 'Pieces', 'Boxes'];
  const POSITIVE_INT_REGEX = /^[1-9]\d*$/;
  let rowIdSeq = 0;

  function announceOrderStatus(text) {
    if (!orderLiveRegion) return;
    orderLiveRegion.textContent = '';
    window.requestAnimationFrame(function () {
      orderLiveRegion.textContent = text;
    });
  }

  function showOrderBanner(type, text) {
    if (!orderBanner) return;
    orderBanner.className = 'form-banner is-visible ' + (type === 'error' ? 'is-error' : 'is-info');
    const iconSvg =
      type === 'error'
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';
    orderBanner.innerHTML = iconSvg + '<span></span>';
    orderBanner.querySelector('span').textContent = text;
  }

  function clearOrderBanner() {
    if (!orderBanner) return;
    orderBanner.className = 'form-banner';
    orderBanner.innerHTML = '';
  }

  function setFieldError(inputEl, message) {
    if (!inputEl) return;
    const errId = inputEl.getAttribute('aria-describedby');
    const errEl = errId ? document.getElementById(errId) : null;
    if (message) {
      inputEl.setAttribute('aria-invalid', 'true');
      if (errEl) {
        errEl.textContent = message;
        errEl.classList.add('is-visible');
      }
    } else {
      inputEl.removeAttribute('aria-invalid');
      if (errEl) {
        errEl.textContent = '';
        errEl.classList.remove('is-visible');
      }
    }
  }

  function clearRowErrors(rowEl) {
    if (!rowEl) return;
    setFieldError(rowEl.querySelector('[data-field="composition"]'), '');
    setFieldError(rowEl.querySelector('[data-field="quantity"]'), '');
    setFieldError(rowEl.querySelector('[data-field="unit"]'), '');
  }

  function createOrderRow() {
    rowIdSeq += 1;
    const uid = 'row-' + rowIdSeq;
    const row = document.createElement('div');
    row.className = 'order-row';
    row.dataset.rowId = uid;

    row.innerHTML = `
      <div class="order-row-top">
        <span class="order-row-badge" data-row-badge>Composition #${rowIdSeq}</span>
      </div>

      <div class="order-cell">
        <label class="order-cell-label" for="${uid}-comp">Composition</label>
        <div class="catalogue-input-wrap">
          <input type="text" id="${uid}-comp" class="form-control"
            data-field="composition" placeholder="Enter composition"
            autocomplete="off" role="combobox" aria-autocomplete="list"
            aria-expanded="false" aria-controls="${uid}-comp-listbox"
            aria-describedby="${uid}-comp-err">
          <div class="catalogue-dropdown" id="${uid}-comp-listbox"
            role="listbox" aria-label="Catalogue suggestions"
            data-catalogue-dropdown hidden></div>
        </div>
        <div class="catalogue-selected-meta" data-catalogue-selected hidden></div>
        <span class="field-error" id="${uid}-comp-err" role="alert"></span>
      </div>

      <div class="order-cell">
        <label class="order-cell-label" for="${uid}-qty">Quantity</label>
        <input type="number" id="${uid}-qty" class="form-control"
          data-field="quantity" min="1" step="1"
          inputmode="numeric" placeholder="e.g. 10"
          aria-describedby="${uid}-qty-err">
        <span class="field-error" id="${uid}-qty-err" role="alert"></span>
      </div>

      <div class="order-cell">
        <label class="order-cell-label" for="${uid}-unit">Unit</label>
        <select id="${uid}-unit" class="form-control"
          data-field="unit" aria-describedby="${uid}-unit-err">
          <option value="">Select unit</option>
          <option value="Strips">Strips</option>
          <option value="Pieces">Pieces</option>
          <option value="Boxes">Boxes</option>
        </select>
        <span class="field-error" id="${uid}-unit-err" role="alert"></span>
      </div>

      <div class="order-cell order-remarks-cell">
        <label class="order-cell-label" for="${uid}-remarks">Remarks</label>
        <textarea id="${uid}-remarks" class="form-control"
          data-field="remarks" rows="2" maxlength="200"
          placeholder="Optional notes"></textarea>
        <button type="button" class="btn-remove-row" data-remove-row hidden style="margin-top:8px;width:auto;">
          Remove Row
        </button>
      </div>

      <div class="order-cart-action">
        <button type="button" class="btn btn-add-to-cart" data-add-to-cart disabled>
          Add to Cart
        </button>
        <span class="order-cart-feedback" data-cart-feedback aria-live="polite"></span>
      </div>
    `;

    if (window.RajCatalogue && typeof window.RajCatalogue.attachRow === 'function') {
      window.RajCatalogue.attachRow(row);
    }

    updateCartAddButton(row);
    return row;
  }

  function getSelectedCatalogueProduct(rowEl) {
    if (!rowEl) return null;
    if (window.RajCatalogue && typeof window.RajCatalogue.getRowSelection === 'function') {
      return window.RajCatalogue.getRowSelection(rowEl);
    }
    return rowEl._selectedCatalogueProduct || null;
  }

  function clearStaleCatalogueSelection(rowEl, currentText) {
    if (!rowEl) return;
    const selected = rowEl._selectedCatalogueProduct;
    if (!selected) return;
    const expectedText = rowEl.dataset.catalogueDisplayText || '';
    if (currentText !== expectedText) {
      if (window.RajCatalogue && typeof window.RajCatalogue.clearRowSelection === 'function') {
        window.RajCatalogue.clearRowSelection(rowEl);
      } else {
        rowEl._selectedCatalogueProduct = null;
        delete rowEl.dataset.catalogueDisplayText;
        const metaEl = rowEl.querySelector('[data-catalogue-selected]');
        if (metaEl) {
          metaEl.hidden = true;
          metaEl.textContent = '';
        }
      }
    }
  }

  function getOrderRowCartPayload(rowEl) {
    if (!rowEl) return null;

    const compEl = rowEl.querySelector('[data-field="composition"]');
    const qtyEl = rowEl.querySelector('[data-field="quantity"]');
    const unitEl = rowEl.querySelector('[data-field="unit"]');
    const remarksEl = rowEl.querySelector('[data-field="remarks"]');

    const composition = compEl ? compEl.value.trim() : '';
    const quantity = qtyEl ? qtyEl.value.trim() : '';
    const unit = unitEl ? unitEl.value : '';
    const remarks = remarksEl ? remarksEl.value.trim() : '';
    const validQuantity = POSITIVE_INT_REGEX.test(quantity) && Number.isSafeInteger(Number(quantity));
    const product = getSelectedCatalogueProduct(rowEl);
    const ready = Boolean(composition && validQuantity && ALLOWED_UNITS.indexOf(unit) !== -1);

    const signature = JSON.stringify({
      composition: composition,
      quantity: quantity,
      unit: unit,
      remarks: remarks,
      product: product
    });

    return {
      ready: ready,
      composition: composition,
      quantity: quantity,
      unit: unit,
      remarks: remarks,
      product: product,
      signature: signature
    };
  }

  function updateCartAddButton(rowEl) {
    if (!rowEl) return;

    const button = rowEl.querySelector('[data-add-to-cart]');
    if (!button) return;

    const payload = getOrderRowCartPayload(rowEl);
    const cartAvailable = Boolean(window.RajCart && typeof window.RajCart.addItem === 'function');
    const alreadyAdded = Boolean(payload && rowEl.dataset.cartAddedSignature === payload.signature);

    button.disabled = !cartAvailable || !payload || !payload.ready || alreadyAdded;
    button.classList.toggle('is-added', alreadyAdded);
    button.textContent = alreadyAdded ? 'Added to Cart' : 'Add to Cart';
    button.setAttribute('aria-label', alreadyAdded ? 'This medicine has been added to your cart' : 'Add this medicine to your cart');

    if (!cartAvailable) button.title = 'Cart is not available. Please reload the page.';
    else button.removeAttribute('title');
  }

  function addOrderRowToCart(rowEl) {
    const payload = getOrderRowCartPayload(rowEl);

    if (!window.RajCart || typeof window.RajCart.addItem !== 'function') {
      showOrderBanner('error', 'The cart could not be loaded. Please refresh the page and try again.');
      return;
    }

    if (!payload || !payload.ready) {
      updateCartAddButton(rowEl);
      showOrderBanner('error', 'Complete Composition, Quantity and Unit before adding this medicine to your cart.');
      return;
    }

    if (businessNameInput && typeof window.RajCart.setBusinessName === 'function') {
      window.RajCart.setBusinessName(businessNameInput.value);
    }

    const result = window.RajCart.addItem({
      composition: payload.composition,
      quantity: payload.quantity,
      unit: payload.unit,
      remarks: payload.remarks,
      product: payload.product
    });

    if (!result || !result.ok) {
      showOrderBanner('error', result && result.error ? result.error : 'This medicine could not be added to the cart.');
      return;
    }
    updateCartNavigation();

    const itemName = payload.product && payload.product.brandName ? payload.product.brandName : payload.composition;

    if (result.persisted) {
      showOrderBanner('info', itemName + ' added to your cart. The Cart shortcut in the navigation is now highlighted.');
    } else {
      showOrderBanner('error', itemName + ' was added for this visit, but browser storage is unavailable. The cart may not survive a refresh.');
    }

    announceOrderStatus(itemName + ' added to cart. ' + result.count + ' medicine entries in your cart.');
    // Remove the medicine from the homepage enquiry list after the cart confirms success.
    const rowsContainer = rowEl.parentElement;
    rowEl.remove();

    if (rowsContainer && rowsContainer.querySelectorAll('.order-row').length === 0) {
      rowsContainer.appendChild(createOrderRow());
    }

    syncOrderRowMeta();

  }

  function updateCartNavigation() {
    if (!window.RajCart || typeof window.RajCart.getCount !== 'function') return;

    const count = window.RajCart.getCount();
    document.querySelectorAll('[data-raj-cart-count]').forEach(function (countElement) {
      countElement.textContent = String(count);

      const indicator = countElement.closest('[data-raj-cart-indicator]');
      if (indicator) indicator.hidden = count === 0;

      const link = countElement.closest('.nav-cart-link, .raj-mobile-cart-shortcut');
      if (link) {
        link.classList.toggle('has-items', count > 0);
        link.setAttribute(
          'aria-label',
          count === 1 ? 'View cart, 1 medicine added' : 'View cart, ' + count + ' medicines added'
        );
      }
    });
  }

  if (window.RajCart) {
    window.addEventListener('raj:cart-updated', updateCartNavigation);
    updateCartNavigation();
  }
  function formatCatalogueMrp(mrp) {
    if (typeof mrp === 'number' && Number.isFinite(mrp)) {
      return 'Rs. ' + (Number.isInteger(mrp) ? String(mrp) : mrp.toFixed(2).replace(/\.00$/, ''));
    }
    return '';
  }

  function syncOrderRowMeta() {
    if (!orderRowsContainer) return;
    const rows = orderRowsContainer.querySelectorAll('.order-row');
    const disableRemove = rows.length <= 1;

    rows.forEach(function (row, idx) {
      const num = idx + 1;
      const badge = row.querySelector('[data-row-badge]');
      if (badge) {
        badge.textContent = 'Composition #' + num;
      }
      const removeBtns = row.querySelectorAll('[data-remove-row]');
      removeBtns.forEach(function (btn) {
        btn.disabled = disableRemove;
        btn.hidden = disableRemove;
        btn.setAttribute('aria-disabled', String(disableRemove));
        btn.setAttribute(
          'aria-label',
          disableRemove
            ? 'Cannot remove the only composition row'
            : 'Remove composition row ' + num
        );
      });
    });
  }

  function validateOrderForm() {
    if (!orderRowsContainer) return { valid: false, items: [], businessName: '' };
    const rows = Array.prototype.slice.call(orderRowsContainer.querySelectorAll('.order-row'));
    const validItems = [];
    let firstInvalidEl = null;
    let hasRowErrors = false;

    rows.forEach(function (row) {
      const compEl = row.querySelector('[data-field="composition"]');
      const qtyEl = row.querySelector('[data-field="quantity"]');
      const unitEl = row.querySelector('[data-field="unit"]');
      const remarksEl = row.querySelector('[data-field="remarks"]');

      const compVal = compEl ? compEl.value.trim() : '';
      const qtyRaw = qtyEl ? qtyEl.value.trim() : '';
      const qtyBadInput = Boolean(qtyEl && qtyEl.validity && qtyEl.validity.badInput);
      const unitVal = unitEl ? unitEl.value : '';
      const remarksVal = remarksEl ? remarksEl.value.trim() : '';

      const isCompletelyEmpty = !compVal && !qtyRaw && !qtyBadInput && !unitVal && !remarksVal;
      if (isCompletelyEmpty) {
        clearRowErrors(row);
        return;
      }

      let rowValid = true;

      if (!compVal) {
        setFieldError(compEl, 'Please enter a composition.');
        if (!firstInvalidEl) firstInvalidEl = compEl;
        rowValid = false;
      } else {
        setFieldError(compEl, '');
      }

      const validQuantity = !qtyBadInput && POSITIVE_INT_REGEX.test(qtyRaw) && Number.isSafeInteger(Number(qtyRaw));
      if (!validQuantity) {
        setFieldError(qtyEl, 'Please enter a valid quantity (whole number, 1 or more).');
        if (!firstInvalidEl) firstInvalidEl = qtyEl;
        rowValid = false;
      } else {
        setFieldError(qtyEl, '');
      }

      if (ALLOWED_UNITS.indexOf(unitVal) === -1) {
        setFieldError(unitEl, 'Please select a unit.');
        if (!firstInvalidEl) firstInvalidEl = unitEl;
        rowValid = false;
      } else {
        setFieldError(unitEl, '');
      }

      if (rowValid) {
        validItems.push({
          composition: compVal,
          quantity: qtyRaw,
          unit: unitVal,
          remarks: remarksVal,
          product: getSelectedCatalogueProduct(row)
        });
      } else {
        hasRowErrors = true;
      }
    });

    if (hasRowErrors) {
      showOrderBanner('error', 'Please complete all highlighted fields or leave unused rows entirely blank.');
      if (firstInvalidEl) firstInvalidEl.focus();
      return { valid: false, items: [], businessName: '' };
    }

    if (validItems.length === 0) {
      const firstRow = rows[0];
      if (firstRow) {
        const cEl = firstRow.querySelector('[data-field="composition"]');
        const qEl = firstRow.querySelector('[data-field="quantity"]');
        const uEl = firstRow.querySelector('[data-field="unit"]');
        setFieldError(cEl, 'Please enter a composition.');
        setFieldError(qEl, 'Please enter a valid quantity (whole number, 1 or more).');
        setFieldError(uEl, 'Please select a unit.');
        if (cEl) cEl.focus();
      }
      showOrderBanner('error', 'Please enter at least one complete composition requirement before proceeding.');
      return { valid: false, items: [], businessName: '' };
    }

    clearOrderBanner();
    return {
      valid: true,
      businessName: businessNameInput ? businessNameInput.value.trim() : '',
      items: validItems
    };
  }

  /**
   * Builds the single-line-per-medicine WhatsApp enquiry text (for 1-10 entries).
   */
  function buildWhatsAppMessage(businessName, items) {
    const lines = [
      'Hello Raj Agencies,',
      '',
      'I would like to enquire about the following generic medicine requirements:'
    ];

    if (businessName) {
      lines.push('', 'Business Name: ' + businessName);
    }

    lines.push('');

    items.forEach(function (item, idx) {
      const cleanComp = item.composition.replace(/\s+/g, ' ').trim();
      const cleanRemarks = item.remarks ? item.remarks.replace(/\s+/g, ' ').trim() : '';
      const prod = item.product;
      let line;

      if (prod && prod.brandName) {
        const brand = String(prod.brandName).replace(/\s+/g, ' ').trim();
        const prodComp = prod.composition ? String(prod.composition).replace(/\s+/g, ' ').trim() : '';
        const company = prod.company ? String(prod.company).replace(/\s+/g, ' ').trim() : '';
        const boxPack = prod.boxPack ? String(prod.boxPack).replace(/\s+/g, ' ').trim() : '';
        const mrpText = formatCatalogueMrp(prod.mrp);

        const parts = [brand + (prodComp ? ' (' + prodComp + ')' : '')];
        if (company) parts.push('Company: ' + company);
        if (boxPack) parts.push('Pack: ' + boxPack);
        if (mrpText) parts.push('Catalogue MRP: ' + mrpText);
        parts.push('Quantity: ' + item.quantity);
        parts.push('Unit: ' + item.unit);
        if (cleanRemarks) parts.push('Remarks: ' + cleanRemarks);
        line = (idx + 1) + '. ' + parts.join(' — ');
      } else {
        line = (idx + 1) + '. ' + cleanComp + ' — Quantity: ' + item.quantity + ' — Unit: ' + item.unit;
        if (cleanRemarks) {
          line += ' — Remarks: ' + cleanRemarks;
        }
      }
      lines.push(line);
    });

    lines.push(
      '',
      'Kindly confirm availability and applicable pricing.',
      '',
      'Thank you.'
    );

    return lines.join('\n');
  }

  /**
   * Builds the short WhatsApp greeting used when >10 medicine entries are
   * exported to an Excel workbook for manual attachment.
   */
  function buildExcelAttachmentGreeting(businessName) {
    const lines = [
      'Hello Raj Agencies,'
    ];

    if (businessName) {
      lines.push('', 'Business Name: ' + businessName);
    }

    lines.push(
      '',
      'Please find attached the Excel sheet containing our generic medicine requirements.',
      '',
      'Kindly review the listed requirements and confirm availability and applicable pricing.',
      '',
      'Thank you.'
    );

    return lines.join('\n');
  }

  function openWhatsAppWithMessage(message, delaySameTabFallback, preOpenedWindow) {
    const waUrl = CONFIG.whatsappUrl + '?text=' + encodeURIComponent(message);
    let whatsappWindow = preOpenedWindow && !preOpenedWindow.closed ? preOpenedWindow : null;

    if (whatsappWindow) {
      try {
        whatsappWindow.location.href = waUrl;
        whatsappWindow.opener = null;
        return;
      } catch (_) {
        try { whatsappWindow.close(); } catch (closeError) { /* Ignore close failure. */ }
      }
    }

    whatsappWindow = window.open(waUrl, '_blank');
    if (whatsappWindow) {
      whatsappWindow.opener = null;
      return;
    }
    if (delaySameTabFallback) {
      window.setTimeout(function () { window.location.assign(waUrl); }, 350);
    } else {
      window.location.assign(waUrl);
    }
  }
  function downloadBlankOrderFormat() {
    const link = document.createElement('a');
    link.href = CONFIG.orderTemplateUrl;
    link.download = CONFIG.orderTemplateFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showOrderBanner(
      'info',
      'The blank Excel template has been downloaded. Complete the required fields and attach the workbook manually in WhatsApp.'
    );
  }
  /* ----------------------------------------------------------------------
     Zero-Dependency OOXML (.xlsx) Template Populator
     Reads downloads/Raj-Agencies-Order-Format.xlsx, preserves all styles,
     theme, column widths, merged cells, and data validations, and injects
     the submitted order data into xl/worksheets/sheet1.xml.
     ---------------------------------------------------------------------- */
  const CRC32_TABLE = (function () {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i += 1) {
      let c = i;
      for (let k = 0; k < 8; k += 1) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[i] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i += 1) {
      crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;')
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
  }

  function parseZipEntries(buffer) {
    const bytes = new Uint8Array(buffer);
    const view = new DataView(buffer);
    const decoder = new TextDecoder('utf-8');

    // Locate End of Central Directory record (EOCD signature: 0x06054b50)
    let eocdOffset = -1;
    const minOffset = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOffset; i -= 1) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset === -1) {
      throw new Error('Invalid Excel template archive (missing EOCD).');
    }

    const totalEntries = view.getUint16(eocdOffset + 10, true);
    const cdOffset = view.getUint32(eocdOffset + 16, true);

    const entries = [];
    let ptr = cdOffset;
    for (let idx = 0; idx < totalEntries; idx += 1) {
      if (view.getUint32(ptr, true) !== 0x02014b50) {
        throw new Error('Invalid Excel template archive (corrupt central directory).');
      }
      const compressionMethod = view.getUint16(ptr + 10, true);
      const modTime = view.getUint16(ptr + 12, true);
      const modDate = view.getUint16(ptr + 14, true);
      const entryCrc = view.getUint32(ptr + 16, true);
      const compressedSize = view.getUint32(ptr + 20, true);
      const uncompressedSize = view.getUint32(ptr + 24, true);
      const nameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const localHeaderOffset = view.getUint32(ptr + 42, true);

      const nameBytes = bytes.slice(ptr + 46, ptr + 46 + nameLen);
      const name = decoder.decode(nameBytes);

      const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
      const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
      const compressedData = bytes.slice(dataStart, dataStart + compressedSize);

      entries.push({
        name: name,
        nameBytes: nameBytes,
        compressionMethod: compressionMethod,
        modTime: modTime,
        modDate: modDate,
        crc: entryCrc,
        compressedSize: compressedSize,
        uncompressedSize: uncompressedSize,
        compressedData: compressedData
      });

      ptr += 46 + nameLen + extraLen + commentLen;
    }

    return entries;
  }

  function buildZipArchive(entries) {
    let totalLocalSize = 0;
    let totalCdSize = 0;

    entries.forEach(function (entry) {
      totalLocalSize += 30 + entry.nameBytes.length + entry.compressedData.length;
      totalCdSize += 46 + entry.nameBytes.length;
    });

    const out = new Uint8Array(totalLocalSize + totalCdSize + 22);
    const view = new DataView(out.buffer);
    let offset = 0;
    const offsets = [];

    entries.forEach(function (entry) {
      offsets.push(offset);
      view.setUint32(offset, 0x04034b50, true); // Local file header signature
      view.setUint16(offset + 4, 20, true); // Version needed
      view.setUint16(offset + 6, 0, true); // Flags
      view.setUint16(offset + 8, entry.compressionMethod, true);
      view.setUint16(offset + 10, entry.modTime, true);
      view.setUint16(offset + 12, entry.modDate, true);
      view.setUint32(offset + 14, entry.crc, true);
      view.setUint32(offset + 18, entry.compressedSize, true);
      view.setUint32(offset + 22, entry.uncompressedSize, true);
      view.setUint16(offset + 26, entry.nameBytes.length, true);
      view.setUint16(offset + 28, 0, true); // Extra field length
      out.set(entry.nameBytes, offset + 30);
      out.set(entry.compressedData, offset + 30 + entry.nameBytes.length);
      offset += 30 + entry.nameBytes.length + entry.compressedData.length;
    });

    const cdStart = offset;
    entries.forEach(function (entry, idx) {
      view.setUint32(offset, 0x02014b50, true); // Central directory header signature
      view.setUint16(offset + 4, 20, true); // Version made by
      view.setUint16(offset + 6, 20, true); // Version needed
      view.setUint16(offset + 8, 0, true); // Flags
      view.setUint16(offset + 10, entry.compressionMethod, true);
      view.setUint16(offset + 12, entry.modTime, true);
      view.setUint16(offset + 14, entry.modDate, true);
      view.setUint32(offset + 16, entry.crc, true);
      view.setUint32(offset + 20, entry.compressedSize, true);
      view.setUint32(offset + 24, entry.uncompressedSize, true);
      view.setUint16(offset + 28, entry.nameBytes.length, true);
      view.setUint16(offset + 30, 0, true); // Extra len
      view.setUint16(offset + 32, 0, true); // Comment len
      view.setUint16(offset + 34, 0, true); // Disk start
      view.setUint16(offset + 36, 0, true); // Internal attrs
      view.setUint32(offset + 38, 0, true); // External attrs
      view.setUint32(offset + 42, offsets[idx], true);
      out.set(entry.nameBytes, offset + 46);
      offset += 46 + entry.nameBytes.length;
    });

    const cdSize = offset - cdStart;
    view.setUint32(offset, 0x06054b50, true); // EOCD signature
    view.setUint16(offset + 4, 0, true);
    view.setUint16(offset + 6, 0, true);
    view.setUint16(offset + 8, entries.length, true);
    view.setUint16(offset + 10, entries.length, true);
    view.setUint32(offset + 12, cdSize, true);
    view.setUint32(offset + 16, cdStart, true);
    view.setUint16(offset + 20, 0, true);

    return out;
  }

  function populateTemplateSheetXml(templateXml, businessName, items) {
    const firstDataRow = 6;
    const minLastRow = 36;
    const lastRow = Math.max(minLastRow, firstDataRow + items.length - 1);

    // Read real style IDs from the source workbook instead of assuming a style index.
    function getStyle(cellRef, fallback) {
      const match = new RegExp('<c\\b[^>]*\\br="' + cellRef + '"[^>]*\\bs="(\\d+)"[^>]*>').exec(templateXml);
      return match ? match[1] : fallback;
    }
    function inlineCell(ref, style, value) {
      return '<c r="' + ref + '" s="' + style + '" t="inlineStr"><is><t xml:space="preserve">' + escapeXml(value) + '</t></is></c>';
    }

    const titleStyle = getStyle('A1', '11');
    const subtitleStyle = getStyle('A2', '14');
    const noteStyle = getStyle('A3', '13');
    const headerStyles = {
      A: getStyle('A5', '1'), B: getStyle('B5', '2'),
      C: getStyle('C5', '3'), D: getStyle('D5', '4')
    };

    const subtitleText = 'Wholesale Distributor of Generic Medicines  |  Since 2018';
    const noteText = businessName
      ? 'Business Name: ' + businessName + '  |  Submitting an enquiry does not confirm an order or reserve stock.'
      : 'Submitting an enquiry does not confirm an order or reserve stock. Availability and applicable pricing are subject to confirmation.';

    const rowXmlParts = [
      '<row r="1" ht="46" customHeight="1">' + inlineCell('A1', titleStyle, 'RAJ AGENCIES  |  Order Enquiry Format') + '</row>',
      '<row r="2" ht="24" customHeight="1">' + inlineCell('A2', subtitleStyle, subtitleText) + '</row>',
      '<row r="3" ht="42" customHeight="1">' + inlineCell('A3', noteStyle, noteText) + '</row>',
      '<row r="4" ht="8" customHeight="1"></row>',
      '<row r="5" ht="34" customHeight="1">' +
        inlineCell('A5', headerStyles.A, 'Composition') +
        inlineCell('B5', headerStyles.B, 'Quantity') +
        inlineCell('C5', headerStyles.C, 'Unit') +
        inlineCell('D5', headerStyles.D, 'Remarks') +
      '</row>'
    ];

    for (let r = firstDataRow; r <= lastRow; r += 1) {
      const idx = r - firstDataRow;
      // The template uses its first data-row style once, then alternates two row styles.
      const styleSourceRow = r === firstDataRow ? firstDataRow : (r % 2 === 1 ? 7 : 8);
      const styles = {
        A: getStyle('A' + styleSourceRow, '7'),
        B: getStyle('B' + styleSourceRow, '8'),
        C: getStyle('C' + styleSourceRow, '8'),
        D: getStyle('D' + styleSourceRow, '7')
      };

      if (idx < items.length) {
        const item = items[idx];
        const prod = item.product;
        let composition = item.composition.replace(/\s+/g, ' ').trim();
        let remarks = item.remarks ? item.remarks.replace(/\s+/g, ' ').trim() : '';

        if (prod && prod.brandName) {
          const brand = String(prod.brandName).replace(/\s+/g, ' ').trim();
          const prodComp = prod.composition ? String(prod.composition).replace(/\s+/g, ' ').trim() : '';
          const company = prod.company ? String(prod.company).replace(/\s+/g, ' ').trim() : '';
          const boxPack = prod.boxPack ? String(prod.boxPack).replace(/\s+/g, ' ').trim() : '';
          const mrpText = formatCatalogueMrp(prod.mrp);

          composition = prodComp ? (brand + ' — ' + prodComp) : brand;
          const metaParts = [];
          if (company) metaParts.push('Company: ' + company);
          if (boxPack) metaParts.push('Pack: ' + boxPack);
          if (mrpText) metaParts.push('Catalogue MRP: ' + mrpText);
          if (remarks) metaParts.push(remarks);
          remarks = metaParts.join(' | ');
        }

        const quantity = String(Number(item.quantity));
        const unit = item.unit;
        const remarksCell = remarks
          ? inlineCell('D' + r, styles.D, remarks)
          : '<c r="D' + r + '" s="' + styles.D + '"/>';

        rowXmlParts.push(
          '<row r="' + r + '" ht="28" customHeight="1">' +
          inlineCell('A' + r, styles.A, composition) +
          '<c r="B' + r + '" s="' + styles.B + '"><v>' + quantity + '</v></c>' +
          inlineCell('C' + r, styles.C, unit) +
          remarksCell +
          '</row>'
        );
      } else {
        rowXmlParts.push(
          '<row r="' + r + '" ht="28" customHeight="1">' +
          '<c r="A' + r + '" s="' + styles.A + '"/><c r="B' + r + '" s="' + styles.B + '"/>' +
          '<c r="C' + r + '" s="' + styles.C + '"/><c r="D' + r + '" s="' + styles.D + '"/>' +
          '</row>'
        );
      }
    }

    let updatedXml = templateXml.replace(/<dimension\b[^>]*\/>/, '<dimension ref="A1:D' + lastRow + '"/>');
    updatedXml = updatedXml.replace(/<sheetData>[\s\S]*?<\/sheetData>/, '<sheetData>' + rowXmlParts.join('') + '</sheetData>');
    updatedXml = updatedXml.replace(/sqref="C6:C\d+"/, 'sqref="C6:C' + lastRow + '"');
    updatedXml = updatedXml.replace(/sqref="B6:B\d+"/, 'sqref="B6:B' + lastRow + '"');
    return updatedXml;
  }
  async function generatePopulatedWorkbookBlob(businessName, items) {
    // The source workbook and its original worksheet XML are embedded at patch time.
    // This works from file://, localhost and HTTPS without fetching a relative asset.
    function decodeBase64(value) {
      const binary = window.atob(value);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      return bytes;
    }

    const templateBytes = decodeBase64(EMBEDDED_ORDER_TEMPLATE_BASE64);
    const entries = parseZipEntries(templateBytes.buffer);
    const sheetEntry = entries.find(function (entry) {
      return entry.name === 'xl/worksheets/sheet1.xml';
    });
    if (!sheetEntry) throw new Error('The embedded workbook does not contain its first worksheet.');

    const templateXml = new TextDecoder('utf-8').decode(decodeBase64(EMBEDDED_ORDER_SHEET_XML_BASE64));
    const updatedXml = populateTemplateSheetXml(templateXml, businessName, items);
    const updatedBytes = new TextEncoder().encode(updatedXml);

    // Keep the original workbook styles, theme, dimensions and other OOXML parts.
    sheetEntry.compressionMethod = 0;
    sheetEntry.compressedData = updatedBytes;
    sheetEntry.compressedSize = updatedBytes.length;
    sheetEntry.uncompressedSize = updatedBytes.length;
    sheetEntry.crc = crc32(updatedBytes);

    const zipBytes = buildZipArchive(entries);
    return new Blob([zipBytes], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
  }
  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 10000);
  }

  if (orderRowsContainer && orderForm) {
    // Start with one blank medicine row; visitors can add or remove rows dynamically
    orderRowsContainer.appendChild(createOrderRow());
    syncOrderRowMeta();

    /* Add Another Medicine */
    if (addRowBtn) {
      addRowBtn.addEventListener('click', function () {
        const newRow = createOrderRow();
        orderRowsContainer.appendChild(newRow);
        syncOrderRowMeta();
        const count = orderRowsContainer.querySelectorAll('.order-row').length;
        announceOrderStatus('Added composition row ' + count + '.');
        const compInput = newRow.querySelector('[data-field="composition"]');
        if (compInput) compInput.focus();
      });
    }

    /* Delegated Add to Cart and Remove Row controls */
    orderRowsContainer.addEventListener('click', function (event) {
      const addToCartBtn = event.target.closest('[data-add-to-cart]');
      if (addToCartBtn) {
        const addRow = addToCartBtn.closest('.order-row');
        if (addRow && !addToCartBtn.disabled) addOrderRowToCart(addRow);
        return;
      }

      const removeBtn = event.target.closest('[data-remove-row]');
      if (!removeBtn || removeBtn.disabled) return;
      const rows = orderRowsContainer.querySelectorAll('.order-row');
      if (rows.length <= 1) return;

      const row = removeBtn.closest('.order-row');
      if (!row) return;
      const prevRow = row.previousElementSibling;
      const nextRow = row.nextElementSibling;
      row.remove();
      syncOrderRowMeta();

      const remaining = orderRowsContainer.querySelectorAll('.order-row').length;
      announceOrderStatus('Removed composition row. ' + remaining + ' row' + (remaining === 1 ? '' : 's') + ' remaining.');

      const focusTarget = prevRow || nextRow;
      if (focusTarget) {
        const compInput = focusTarget.querySelector('[data-field="composition"]');
        if (compInput) compInput.focus();
      }
    });

    /* Delegated Live Error Clearing on Edit */
    orderRowsContainer.addEventListener('input', function (event) {
      const target = event.target;
      if (!target.matches('[data-field]')) return;
      if (target.getAttribute('aria-invalid') === 'true') {
        setFieldError(target, '');
      }
      const row = target.closest('.order-row');
      if (row) {
        if (target.matches('[data-field="composition"]')) {
          clearStaleCatalogueSelection(row, target.value.trim());
        }
        const c = row.querySelector('[data-field="composition"]');
        const q = row.querySelector('[data-field="quantity"]');
        const u = row.querySelector('[data-field="unit"]');
        if (!c.value.trim() && !q.value.trim() && !(q.validity && q.validity.badInput) && !u.value) {
          clearRowErrors(row);
        }
        updateCartAddButton(row);
      }
    });

    orderRowsContainer.addEventListener('change', function (event) {
      const target = event.target;
      if (target.matches('[data-field="unit"]') && target.getAttribute('aria-invalid') === 'true' && target.value) {
        setFieldError(target, '');
      }
      const row = target.closest('.order-row');
      if (row) updateCartAddButton(row);
    });

    /* Submit: up to 10 entries as WhatsApp text; 11+ as a populated workbook. */
    orderForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      const result = validateOrderForm();
      if (!result.valid) return;

      if (result.items.length <= CONFIG.maxWhatsAppItems) {
        const message = buildWhatsAppMessage(result.businessName, result.items);
        openWhatsAppWithMessage(message, false);
        showOrderBanner(
          'info',
          'A WhatsApp enquiry with ' + result.items.length + ' ' + (result.items.length === 1 ? 'medicine entry' : 'medicine entries') + ' is ready. Review the message and press Send in WhatsApp.'
        );
        return;
      }

      // Reserve a browser tab during the user click so popup blockers do not
      // prevent WhatsApp from opening after the workbook is generated.
      const whatsappWindow = window.open('about:blank', '_blank');
      if (whatsappWindow) whatsappWindow.opener = null;
      showOrderBanner('info', 'Preparing a populated Excel workbook with all ' + result.items.length + ' medicine entries...');

      try {
        const blob = await generatePopulatedWorkbookBlob(result.businessName, result.items);
        triggerBlobDownload(blob, CONFIG.generatedWorkbookFilename);
        const greeting = buildExcelAttachmentGreeting(result.businessName);
        openWhatsAppWithMessage(greeting, true, whatsappWindow);
        showOrderBanner(
          'info',
          'The populated workbook ' + CONFIG.generatedWorkbookFilename + ' has been downloaded. WhatsApp is open with a greeting; attach the downloaded Excel file manually before sending.'
        );
      } catch (error) {
        if (whatsappWindow && !whatsappWindow.closed) {
          try { whatsappWindow.close(); } catch (closeError) { /* Ignore close failure. */ }
        }
        const detail = error && error.message ? error.message : 'Unexpected workbook-generation error';
        showOrderBanner(
          'error',
          'The Excel workbook could not be generated: ' + detail + '. You can still download the blank template, complete it and attach it manually in WhatsApp.'
        );
      }
    });
    /* Copy enquiry text is available only for the WhatsApp text workflow (up to 10 entries). */
    if (copyEnquiryBtn) {
      copyEnquiryBtn.addEventListener('click', function () {
        const result = validateOrderForm();
        if (!result.valid) return;
        if (result.items.length > CONFIG.maxWhatsAppItems) {
          showOrderBanner(
            'info',
            'This enquiry contains more than 10 medicine entries. Use "Enquire on WhatsApp" to generate the populated Excel workbook.'
          );
          return;
        }

        const message = buildWhatsAppMessage(result.businessName, result.items);
        function reportCopied() {
          showOrderBanner('info', 'The formatted enquiry has been copied. You can paste it into WhatsApp.');
        }
        function reportCopyFailure() {
          showOrderBanner('error', 'The enquiry could not be copied automatically. Use Enquire on WhatsApp instead.');
        }

        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(message).then(reportCopied).catch(function () {
            try {
              const field = document.createElement('textarea');
              field.value = message;
              field.setAttribute('readonly', '');
              field.style.position = 'fixed';
              field.style.left = '-9999px';
              document.body.appendChild(field);
              field.select();
              const copied = document.execCommand('copy');
              field.remove();
              if (copied) reportCopied(); else reportCopyFailure();
            } catch (_) { reportCopyFailure(); }
          });
        } else {
          try {
            const field = document.createElement('textarea');
            field.value = message;
            field.setAttribute('readonly', '');
            field.style.position = 'fixed';
            field.style.left = '-9999px';
            document.body.appendChild(field);
            field.select();
            const copied = document.execCommand('copy');
            field.remove();
            if (copied) reportCopied(); else reportCopyFailure();
          } catch (_) { reportCopyFailure(); }
        }
      });
    }
    if (downloadFormatBtn) {
      downloadFormatBtn.addEventListener('click', downloadBlankOrderFormat);
    }
  }

  if (footerDownloadFormatBtn) {
    footerDownloadFormatBtn.addEventListener('click', downloadBlankOrderFormat);
  }

  /* ----------------------------------------------------------------------
     Accessible FAQ Accordion
     ---------------------------------------------------------------------- */
  const faqList = document.getElementById('faq-list');
  if (faqList) {
    const faqTriggers = Array.prototype.slice.call(faqList.querySelectorAll('.faq-trigger'));

    faqList.addEventListener('click', function (event) {
      const trigger = event.target.closest('.faq-trigger');
      if (!trigger) return;
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      const item = trigger.closest('.faq-item');
      if (!panel) return;

      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const nextState = !isExpanded;
      trigger.setAttribute('aria-expanded', String(nextState));
      panel.hidden = !nextState;
      if (item) {
        item.classList.toggle('is-open', nextState);
      }
    });

    faqList.addEventListener('keydown', function (event) {
      const trigger = event.target.closest('.faq-trigger');
      if (!trigger) return;
      const idx = faqTriggers.indexOf(trigger);
      if (idx === -1) return;

      let nextIdx = -1;
      if (event.key === 'ArrowDown') {
        nextIdx = (idx + 1) % faqTriggers.length;
      } else if (event.key === 'ArrowUp') {
        nextIdx = (idx - 1 + faqTriggers.length) % faqTriggers.length;
      } else if (event.key === 'Home') {
        nextIdx = 0;
      } else if (event.key === 'End') {
        nextIdx = faqTriggers.length - 1;
      }

      if (nextIdx !== -1) {
        event.preventDefault();
        faqTriggers[nextIdx].focus();
      }
    });
  }

  /* ----------------------------------------------------------------------
     Visual Motion Enhancements & Flow Indicators
     ---------------------------------------------------------------------- */
  function appendDecor(parent, html, cls, tag) {
    if (!parent) return null;
    const el = document.createElement(tag || 'div');
    el.className = cls;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = html || '';
    parent.appendChild(el);
    return el;
  }

  function insertDecor(parent, html, cls, refNode) {
    if (!parent) return null;
    const el = document.createElement('div');
    el.className = cls;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = html;
    parent.insertBefore(el, refNode || null);
    return el;
  }

  function createDotMarkup(count) {
    let html = '';
    for (let i = 0; i < count; i += 1) {
      html += '<i></i>';
    }
    return html;
  }

  // Soft ambient glow layer behind sections
  const ambientLayer = document.createElement('div');
  ambientLayer.className = 'ambient';
  ambientLayer.setAttribute('aria-hidden', 'true');
  ambientLayer.innerHTML = '<i></i><i></i><i></i>';
  if (bgStage && bgStage.parentNode) {
    bgStage.parentNode.insertBefore(ambientLayer, bgStage.nextSibling);
  } else {
    document.body.appendChild(ambientLayer);
  }

  // Hero heartbeat line + route indicator
  const heroEcg = appendDecor(
    document.querySelector('.hero-card'),
    '<svg viewBox="0 0 400 36" preserveAspectRatio="none"><path pathLength="1" d="M0 18H120l10-12 12 26 12-32 10 18H260l8-6 8 6H400"/></svg>',
    'ecg'
  );
  if (heroEcg) {
    heroEcg.insertAdjacentHTML(
      'beforeend',
      '<div class="route"><span style="--k:0">Manufacturers</span><span style="--k:1">Raj Agencies</span><span style="--k:2">Healthcare buyers</span></div>'
    );
  }

  // How to order step arrows
  const howSteps = document.querySelectorAll('.how-step');
  for (let j = 0; j < howSteps.length - 1; j += 1) {
    appendDecor(howSteps[j], '', 'link-arrow', 'i');
  }

  // Contact ring effect & FAQ radiating signal rings
  appendDecor(document.querySelector('.enquiry-card'), '', 'ring-fx', 'i');
  appendDecor(document.querySelector('#faqs .section-header'), '<b style="--k:0"></b><b style="--k:1"></b><b style="--k:2"></b>', 'ripple');

  // Vertical light spine between sections
  mainSections.forEach(function (section, idx, all) {
    if (idx < all.length - 1) {
      appendDecor(section, '', 'gap-spine', 'i');
    }
  });

  // Draw-on-view triggers for How to Order & Why Raj Agencies
  const drawTargets = document.querySelectorAll('.how-steps, .why-feature');
  if ('IntersectionObserver' in window) {
    const drawObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-drawn');
            drawObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    drawTargets.forEach(function (target) {
      drawObserver.observe(target);
    });
  } else {
    drawTargets.forEach(function (target) {
      target.classList.add('is-drawn');
    });
  }

  // Product range: sequential category highlight + synchronized indicator dots
  const categoryChips = document.querySelectorAll('.category-chip');
  categoryChips.forEach(function (chip, idx) {
    chip.style.setProperty('--ci', String(idx));
  });

  const categoryList = document.querySelector('.category-list');
  let rangeDots = null;
  if (categoryList && categoryChips.length) {
    rangeDots = insertDecor(categoryList.parentNode, createDotMarkup(categoryChips.length), 'dots-row', categoryList.nextSibling);
  }

  if (!prefersReducedMotion && categoryChips.length) {
    let activeChipIdx = 0;
    let scanTimer = null;

    const tickCategoryScan = function () {
      categoryChips.forEach(function (chip, idx) {
        chip.classList.toggle('scan', idx === activeChipIdx);
      });
      if (rangeDots) {
        Array.prototype.forEach.call(rangeDots.children, function (dot, idx) {
          dot.classList.toggle('on', idx === activeChipIdx);
        });
      }
      activeChipIdx = (activeChipIdx + 1) % categoryChips.length;
    };

    const rangeSection = document.getElementById('product-range');
    if (rangeSection && 'IntersectionObserver' in window) {
      const rangeObserver = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting && !scanTimer) {
          tickCategoryScan();
          scanTimer = setInterval(tickCategoryScan, 1400);
        } else if (!entries[0].isIntersecting && scanTimer) {
          clearInterval(scanTimer);
          scanTimer = null;
        }
      });
      rangeObserver.observe(rangeSection);
    }
  }

  // Order form live readiness indicator (Business Name is optional)
  const enquiryHeader = document.querySelector('.enquiry-header');
  if (enquiryHeader && orderForm) {
    const readyFlow = insertDecor(
      enquiryHeader.parentNode,
      '<div class="n"><b>1</b><span>Business</span></div><div class="l"></div><div class="n"><b>2</b><span>Medicines</span></div><div class="l"></div><div class="n"><b>3</b><span>WhatsApp</span></div>',
      'ready-flow',
      enquiryHeader.nextSibling
    );
    const flowNodes = readyFlow.querySelectorAll('.n');
    const flowLines = readyFlow.querySelectorAll('.l');

    const updateReadinessFlow = function () {
      const rows = orderRowsContainer ? orderRowsContainer.querySelectorAll('.order-row') : [];
      let filledCount = 0;
      rows.forEach(function (row) {
        const compInput = row.querySelector('[data-field="composition"]');
        if (compInput && compInput.value.trim()) filledCount += 1;
      });
      const hasMedicines = filledCount > 0;
      flowNodes[0].classList.toggle('on', true);
      flowNodes[1].classList.toggle('on', hasMedicines);
      flowNodes[2].classList.toggle('on', hasMedicines);
      flowLines[0].classList.toggle('on', hasMedicines);
      flowLines[1].classList.toggle('on', hasMedicines);
    };

    orderForm.addEventListener('input', updateReadinessFlow);
    orderForm.addEventListener('click', function (event) {
      if (event.target.closest('[data-remove-row]') || event.target.closest('#add-row-btn') || event.target.closest('[data-add-to-cart]')) {
        setTimeout(updateReadinessFlow, 0);
      }
    });
    updateReadinessFlow();
  }

  // FAQ open-state indicator dots
  if (faqList) {
    const faqTriggers = faqList.querySelectorAll('.faq-trigger');
    if (faqTriggers.length) {
      const faqDots = insertDecor(faqList.parentNode, createDotMarkup(faqTriggers.length), 'dots-row', faqList);
      const syncFaqDots = function () {
        faqTriggers.forEach(function (trigger, idx) {
          faqDots.children[idx].classList.toggle('on', trigger.getAttribute('aria-expanded') === 'true');
        });
      };
      faqList.addEventListener('click', function () {
        setTimeout(syncFaqDots, 0);
      });
    }
  }

  // Masked word-by-word section headline reveal
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const titleObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-split-in');
            titleObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    document.querySelectorAll('.section-title').forEach(function (titleEl) {
      if (titleEl.children.length) return;
      const words = titleEl.textContent.trim().split(/\s+/);
      titleEl.setAttribute('aria-label', words.join(' '));
      titleEl.innerHTML = words
        .map(function (word, idx) {
          return '<span class="w" aria-hidden="true"><span style="--i:' + idx + '">' + word + '</span></span> ';
        })
        .join('');
      titleObserver.observe(titleEl);
    });
  }

  // Magnetic hover buttons (fine pointers only)
  if (!prefersReducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.btn-primary, .btn-secondary').forEach(function (btn) {
      btn.classList.add('is-magnetic');
      btn.addEventListener('mousemove', function (event) {
        const rect = btn.getBoundingClientRect();
        const tx = ((event.clientX - rect.left - rect.width / 2) * 0.12).toFixed(1);
        const ty = ((event.clientY - rect.top - rect.height / 2) * 0.2).toFixed(1);
        btn.style.transform = 'translate(' + tx + 'px,' + ty + 'px)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transform = '';
      });
    });
  }

  // Pause offscreen animations & glide-in section panels
  if ('IntersectionObserver' in window) {
    const offscreenObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          entry.target.classList.toggle('offscreen', !entry.isIntersecting);
        });
      },
      { rootMargin: '120px 0px' }
    );
    mainSections.forEach(function (section) {
      offscreenObserver.observe(section);
    });
  }

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    rootEl.classList.add('fx');
    const panelObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            panelObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -6% 0px' }
    );
    mainSections.forEach(function (section) {
      panelObserver.observe(section);
    });
    // Safety net: ensure no section remains hidden
    setTimeout(function () {
      mainSections.forEach(function (section) {
        section.classList.add('is-in');
      });
    }, 6000);
  }
})();

