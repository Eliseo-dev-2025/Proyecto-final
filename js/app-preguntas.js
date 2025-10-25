document.addEventListener("DOMContentLoaded", () => {
        const faqItems = document.querySelectorAll(".faq-item");

        faqItems.forEach(item => {
          const question = item.querySelector(".faq-question");
          const icon = question.querySelector(".icon");

          question.addEventListener("click", () => {
            faqItems.forEach(i => {
              if (i !== item) {
                i.classList.remove("active");
                i.querySelector(".icon").textContent = "+";
              }
            });
            item.classList.toggle("active");
            icon.textContent = item.classList.contains("active") ? "−" : "+";
          });
        });
      });