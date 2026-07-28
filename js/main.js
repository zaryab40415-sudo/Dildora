document.addEventListener('DOMContentLoaded', () => {
    
    /* ==========================================================================
       0. Particles Generation
       ========================================================================== */
    const particlesContainer = document.getElementById('particles');
    const numParticles = 40; // Increased for a more premium feel

    for (let i = 0; i < numParticles; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');

        const size = Math.random() * 3 + 2;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;

        particle.style.left = `${Math.random() * 100}vw`;
        particle.style.top = `${Math.random() * 100}vh`;

        particlesContainer.appendChild(particle);

        gsap.to(particle, {
            y: `+=${Math.random() * 150 - 75}`,
            x: `+=${Math.random() * 150 - 75}`,
            opacity: Math.random() * 0.4 + 0.1,
            duration: Math.random() * 8 + 6,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
        });
    }

    /* ==========================================================================
       1. Custom Cursor
       ========================================================================== */
    const cursor = document.querySelector('.custom-cursor');
    const cursorFollower = document.querySelector('.custom-cursor-follower');
    const isMobile = window.matchMedia("(max-width: 768px)").matches;

    if (!isMobile) {
        let mouseX = 0, mouseY = 0;
        let followerX = 0, followerY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;

            gsap.to(cursor, {
                x: mouseX,
                y: mouseY,
                duration: 0,
                ease: "none"
            });
        });

        gsap.ticker.add(() => {
            followerX += (mouseX - followerX) * 0.15;
            followerY += (mouseY - followerY) * 0.15;

            gsap.set(cursorFollower, {
                x: followerX,
                y: followerY
            });
        });

        const interactives = document.querySelectorAll('button, a, input, select, .custom-radio, .close-modal-btn');
        interactives.forEach(el => {
            el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
            el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
        });
    }

    /* ==========================================================================
       2. Magnetic Hover Effect
       ========================================================================== */
    if (!isMobile) {
        const magneticBtns = document.querySelectorAll('.magnetic-btn');

        magneticBtns.forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const h = rect.width / 2;
                const v = rect.height / 2;
                const x = e.clientX - rect.left - h;
                const y = e.clientY - rect.top - v;

                // Move button slightly towards mouse
                gsap.to(btn, {
                    x: x * 0.4,
                    y: y * 0.4,
                    duration: 0.4,
                    ease: "power3.out"
                });

                // Move text slightly more for parallax effect inside button
                gsap.to(btn.querySelector('span'), {
                    x: x * 0.2,
                    y: y * 0.2,
                    duration: 0.4,
                    ease: "power3.out"
                });
            });

            btn.addEventListener('mouseleave', () => {
                gsap.to(btn, {
                    x: 0,
                    y: 0,
                    duration: 0.7,
                    ease: "elastic.out(1, 0.3)"
                });
                gsap.to(btn.querySelector('span'), {
                    x: 0,
                    y: 0,
                    duration: 0.7,
                    ease: "elastic.out(1, 0.3)"
                });
            });
        });
    }

    /* ==========================================================================
       3. GSAP Initial Animations (Cinematic Reveal)
       ========================================================================== */
    // Split heading by words as requested
    const heroHeading = new SplitType('#hero-heading', { types: 'words' });
    const tl = gsap.timeline();

    gsap.set('.tutor-info, .hero-heading, .hero-subheading, .cta-wrapper, .hero-illustration', { visibility: 'visible' });

    tl.from('.tutor-info span', {
        y: 20,
        opacity: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: "power3.out"
    })
        .from(heroHeading.words, {
            y: 80,
            opacity: 0,
            rotateX: -90,
            stagger: 0.08,
            duration: 1.2,
            ease: "power4.out",
            transformOrigin: "bottom center"
        }, "-=0.4")
        .from('.hero-subheading', {
            y: 30,
            opacity: 0,
            duration: 1.2,
            ease: "power3.out"
        }, "-=0.8")
        .from('.cta-wrapper', {
            scale: 0.9,
            opacity: 0,
            duration: 1,
            ease: "back.out(1.5)"
        }, "-=0.8")
        // Illustration builds itself piece by piece
        .from('.main-svg', {
            opacity: 0,
            duration: 1,
            ease: "power2.inOut"
        }, "-=1.5")
        .from('.svg-bg-circle, .svg-bg-circle-2', {
            scale: 0.5,
            opacity: 0,
            transformOrigin: "center center",
            stagger: 0.2,
            duration: 1.5,
            ease: "power3.out"
        }, "-=1.2")
        .from('.subject-group', {
            y: 50,
            opacity: 0,
            duration: 1.2,
            ease: "power3.out"
        }, "-=1")
        .from('.floating-book, .vocab-card', {
            y: 30,
            opacity: 0,
            scale: 0.8,
            stagger: 0.15,
            duration: 1,
            ease: "back.out(1.2)"
        }, "-=0.8")
        .from('.floating-letter, .star', {
            scale: 0,
            opacity: 0,
            stagger: 0.1,
            duration: 1,
            ease: "back.out(2)",
            transformOrigin: "center center"
        }, "-=0.8");

    /* ==========================================================================
       4. Continuous Organic SVG Animations
       ========================================================================== */

    // Floating books
    gsap.to('.floating-book', {
        y: -15,
        rotation: () => gsap.utils.random(-3, 3),
        duration: () => gsap.utils.random(2.5, 4),
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.3
    });

    // Flipping book pages
    gsap.to('.book-page', {
        attr: { d: "M 160 410 Q 200 380 220 320" }, // Approximate morph
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 1
    });

    // Floating letters and vocab cards
    gsap.to('.floating-letter, .vocab-card', {
        y: -25,
        rotation: () => gsap.utils.random(-15, 15),
        duration: () => gsap.utils.random(3, 5),
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.4
    });

    // Speech bubbles breathing
    gsap.to('.speech-bubble', {
        scale: 1.05,
        rotation: () => gsap.utils.random(-2, 2),
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        transformOrigin: "bottom center",
        stagger: 1.5
    });

    // Twinkling stars
    gsap.to('.star', {
        scale: 1.3,
        opacity: 0.5,
        rotation: 30,
        duration: () => gsap.utils.random(1.5, 2.5),
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.2
    });

    // Coffee Steam Rising
    const steamTl = gsap.timeline({ repeat: -1 });
    steamTl.to('.steam-1', {
        y: -20,
        opacity: 0.6,
        duration: 2,
        ease: "power1.inOut"
    }).to('.steam-1', {
        y: -40,
        opacity: 0,
        duration: 2,
        ease: "power1.inOut"
    }, ">");

    const steamTl2 = gsap.timeline({ repeat: -1, delay: 1 });
    steamTl2.to('.steam-2', {
        y: -20,
        opacity: 0.5,
        duration: 2,
        ease: "power1.inOut"
    }).to('.steam-2', {
        y: -40,
        opacity: 0,
        duration: 2,
        ease: "power1.inOut"
    }, ">");

    // Laptop Screen Glow Pulse
    gsap.to('.laptop-screen', {
        fill: "#2A2A2A",
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
    });

    // Graduation Cap Rotation
    gsap.to('.grad-cap', {
        rotation: 5,
        y: -10,
        duration: 4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        transformOrigin: "center center"
    });

    // Morphing background abstract shapes
    gsap.to('#morph-shape', {
        scaleX: 1.05,
        scaleY: 0.95,
        rotation: 5,
        duration: 5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        transformOrigin: "center center"
    });

    /* ==========================================================================
       5. Parallax Effect on Mouse Move
       ========================================================================== */
    if (!isMobile) {
        document.addEventListener('mousemove', (e) => {
            const x = (e.clientX / window.innerWidth - 0.5) * 2;
            const y = (e.clientY / window.innerHeight - 0.5) * 2;

            // Entire illustration subtly moves
            gsap.to('.hero-illustration', {
                x: x * 15,
                y: y * 15,
                rotationY: x * 4,
                rotationX: -y * 4,
                duration: 1.5,
                ease: "power2.out"
            });

            // Background moves in opposite direction
            gsap.to('.svg-bg-circle', { x: -x * 20, y: -y * 20, duration: 1.5, ease: "power2.out" });

            // Foreground objects move more
            gsap.to('.subject-group', { x: x * 8, y: y * 8, duration: 1.5, ease: "power2.out" });
            gsap.to('.floating-book', { x: x * 25, y: y * 25, duration: 1.5, ease: "power2.out" });
            gsap.to('.floating-letter, .vocab-card', { x: x * 35, y: y * 35, duration: 1.5, ease: "power2.out" });
        });
    }

    /* ==========================================================================
       6. Modal Logic
       ========================================================================== */
    const modalOverlay = document.getElementById('enrollment-modal');
    const openBtn = document.getElementById('open-modal-btn');
    const closeBtn = document.getElementById('close-modal-btn');
    const modalContainer = document.querySelector('.modal-container');

    const openModal = () => {
        // Blur background
        gsap.to('.hero-section, .particles, .blob', {
            filter: "blur(8px)",
            opacity: 0.5,
            duration: 0.5
        });

        modalOverlay.classList.add('active');

        gsap.fromTo(modalContainer,
            { scale: 0.9, opacity: 0, y: 30 },
            { scale: 1, opacity: 1, y: 0, duration: 0.6, ease: "back.out(1.2)", delay: 0.1 }
        );
    };

    const closeModal = () => {
        gsap.to(modalContainer, {
            scale: 0.9,
            opacity: 0,
            y: 30,
            duration: 0.4,
            ease: "power3.in",
            onComplete: () => {
                modalOverlay.classList.remove('active');
            }
        });

        // Remove blur
        gsap.to('.hero-section, .particles, .blob', {
            filter: "blur(0px)",
            opacity: 1,
            duration: 0.5
        });
    };

    openBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);

    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            closeModal();
        }
    });

    /* ==========================================================================
       7. Form Submission (Pure UI Demo)
       ========================================================================== */
    const form = document.getElementById('enrollment-form');
    const submitBtn = document.getElementById('submit-btn');
    const formStatus = document.getElementById('form-status');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
        formStatus.textContent = '';
        formStatus.style.color = 'var(--clr-text)';

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        if (!data.educationLevel || !data.courseSelection) {
            formStatus.textContent = "Please select all required dropdowns.";
            formStatus.style.color = 'var(--clr-accent)';
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
            return;
        }

        try {
            // Simulate network delay for premium cinematic feel
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            console.log("Form Data Submitted (UI Demo):", data);

            // Success State (No storage or backend)
            submitBtn.classList.remove('loading');
            submitBtn.classList.add('success');
            formStatus.textContent = "Enrollment submitted successfully!";
            formStatus.style.color = '#2E7D32'; // Green success color
            
            setTimeout(() => {
                closeModal();
                setTimeout(() => {
                    form.reset();
                    submitBtn.classList.remove('success');
                    submitBtn.disabled = false;
                    formStatus.textContent = "";
                }, 500);
            }, 2500);

        } catch (error) {
            console.error('Error in UI demo:', error);
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
            formStatus.textContent = "An error occurred. Please try again.";
            formStatus.style.color = 'var(--clr-accent)';
        }
    });
});
