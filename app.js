document.addEventListener('DOMContentLoaded', () => {
    const isHomePage = document.body.classList.contains('page-home');
    
    // Resolve asset path based on depth
    let basePath = '';
    const path = window.location.pathname;
    if (path.includes('/teams/') || path.includes('/characters/') || path.includes('/matches/') || path.includes('/gallery/')) {
        const depth = path.split('/').length - 2; 
        basePath = '../'.repeat(Math.max(0, depth));
    }
    
    // 1. Inject or locate cursor element
    let cursorContainer = document.getElementById('custom-cursor-container');
    let cursorImg = null;
    
    // Create custom cursor container on all pages if not present
    if (!cursorContainer) {
        cursorContainer = document.createElement('div');
        cursorContainer.id = 'custom-cursor-container';
        
        cursorContainer.innerHTML = `
            <svg id="custom-cursor-img" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <radialGradient id="sphereShade" cx="35%" cy="30%" r="70%">
                        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.8"/>
                        <stop offset="20%" stop-color="#ffffff" stop-opacity="0.2"/>
                        <stop offset="55%" stop-color="#000000" stop-opacity="0.1"/>
                        <stop offset="85%" stop-color="#000000" stop-opacity="0.5"/>
                        <stop offset="100%" stop-color="#000000" stop-opacity="0.8"/>
                    </radialGradient>
                    <clipPath id="circleClip">
                        <circle cx="100" cy="100" r="96"/>
                    </clipPath>
                    <path id="panel" d="M 100,100 Q 130,130 196,100 A 96 96 0 0 0 148,16.86 Q 140.98,89.02 100,100 Z" stroke="#1c1c1c" stroke-width="2" stroke-linejoin="round" />
                </defs>
                
                <g clip-path="url(#circleClip)">
                    <use href="#panel" fill="#198c48" />
                    <use href="#panel" fill="#f5f5f5" transform="rotate(60, 100, 100)" />
                    <use href="#panel" fill="#dd3c24" transform="rotate(120, 100, 100)" />
                    <use href="#panel" fill="#198c48" transform="rotate(180, 100, 100)" />
                    <use href="#panel" fill="#f5f5f5" transform="rotate(240, 100, 100)" />
                    <use href="#panel" fill="#dd3c24" transform="rotate(300, 100, 100)" />
                </g>
                
                <circle cx="100" cy="100" r="96" fill="url(#sphereShade)" pointer-events="none" />
                <circle cx="100" cy="100" r="96" fill="none" stroke="#111" stroke-width="3" />
            </svg>
        `;
        document.body.appendChild(cursorContainer);
    }
    cursorImg = document.getElementById('custom-cursor-img');

    // 2. Cursor State Logic
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = 0;
    let cursorY = 0;
    
    let isCursorActive = !isHomePage; 
    let scrollProgress = 0;
    
    // Sub-pages: start the volleyball at cursor size immediately
    if (!isHomePage && cursorContainer) {
        if (typeof gsap !== 'undefined') {
            gsap.set(cursorContainer, { scale: 0.04 });
        } else {
            cursorContainer.style.transform = 'scale(0.04)';
        }
        cursorContainer.classList.add('is-active-cursor');
    }

    if (isCursorActive) {
        document.documentElement.classList.add('hide-cursor');
    }

    const addHoverListeners = () => {
        if (!cursorContainer) return;
        const interactables = document.querySelectorAll('a, button, .interactable');
        interactables.forEach(el => {
            el.addEventListener('mouseenter', () => cursorContainer.classList.add('cursor-hover'));
            el.addEventListener('mouseleave', () => cursorContainer.classList.remove('cursor-hover'));
        });
    };
    addHoverListeners();

    if (cursorContainer) {
        window.addEventListener('mousedown', () => cursorContainer.classList.add('cursor-click'));
        window.addEventListener('mouseup', () => cursorContainer.classList.remove('cursor-click'));
    }

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function updateCursor() {
        let targetX = 0;
        let targetY = 0;
        
        let mouseOffsetX = mouseX - window.innerWidth / 2;
        let mouseOffsetY = mouseY - window.innerHeight / 2;

        if (isHomePage) {
            if (scrollProgress <= 0.75) {
                // Keep it completely centered until 75% scroll
                targetX = 0;
                targetY = 0;
            } else {
                // Interpolate from center (0) to mouse offset based on 75%->100% progress
                let t = (scrollProgress - 0.75) / 0.25;
                // Easing for natural movement towards cursor
                t = gsap.parseEase("power2.inOut")(t); 
                
                targetX = mouseOffsetX * t;
                targetY = mouseOffsetY * t;
            }
        } else {
            // Normal cursor behavior on sub-pages
            targetX = mouseOffsetX;
            targetY = mouseOffsetY;
        }

        // Smooth easing towards the calculated target
        cursorX += (targetX - cursorX) * 0.2;
        cursorY += (targetY - cursorY) * 0.2;
        
        if (cursorContainer) {
            // Fast motion drag trailing
            let speed = Math.sqrt(Math.pow(targetX - cursorX, 2) + Math.pow(targetY - cursorY, 2));
            if (speed > 20 && (scrollProgress > 0.9 || !isHomePage)) {
                cursorContainer.classList.add('cursor-drag');
            } else {
                cursorContainer.classList.remove('cursor-drag');
            }

            // Apply GSAP translation to avoid overwriting GSAP's timeline scale
            gsap.set(cursorContainer, { x: cursorX, y: cursorY });
        }
        
        requestAnimationFrame(updateCursor);
    }

    // 3. Homepage Specific Transition
    if (isHomePage && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
        
        let tl = gsap.timeline({
            scrollTrigger: {
                trigger: "body",
                start: "top top",
                end: "1000px top", // Increased scroll distance for smoother sequence
                scrub: 1, // Smooth scrub
                onUpdate: (self) => {
                    scrollProgress = self.progress;
                    
                    if (self.progress >= 0.98) {
                        if (!isCursorActive) {
                            isCursorActive = true;
                            document.documentElement.classList.add('hide-cursor');
                        }
                    } else {
                        if (isCursorActive) {
                            isCursorActive = false;
                            document.documentElement.classList.remove('hide-cursor');
                        }
                    }
                }
            }
        });

        if (cursorContainer) {
            // Exact animation sequence requested:
            tl.to(cursorContainer, { scale: 0.8, duration: 0.25, ease: "none" }) // Scroll 0-25%: scale to 80%
              .to(cursorContainer, { scale: 0.5, duration: 0.25, ease: "none" }) // Scroll 25-50%: scale to 50%
              .to(cursorContainer, { scale: 0.04, duration: 0.25, ease: "power2.inOut" }) // Scroll 50-75%: scale to cursor size
              .to(cursorContainer, { scale: 0.04, duration: 0.25, ease: "none" }); // Scroll 75-100%: maintain scale while targetX/Y interpolates
        }
    }

    // 4. Teams Premium Player Numbers Showcase Interaction
    const teamsSection = document.getElementById('teams');
    if (teamsSection && typeof gsap !== 'undefined') {
        const teamData = {
            karasuno: {
                name: "Karasuno",
                nameJp: "烏野高校",
                tagline: '"Fly."',
                description: "Once known as a national powerhouse, Karasuno is determined to rise again. Driven by relentless ambition and teamwork, the fallen crows continue their journey toward the top.",
                number: "10"
            },
            nekoma: {
                name: "Nekoma",
                nameJp: "音駒高校",
                tagline: '"Connect."',
                description: "Known for their patience and strategy, Nekoma values connection above all else. Every player moves as one, creating a team built on trust and precision.",
                number: "5"
            },
            "aoba-johsai": {
                name: "Aoba Johsai",
                nameJp: "青葉城西高校",
                tagline: '"Control the Court."',
                description: "Aoba Johsai combines talent, discipline, and leadership. Their ability to adapt and control the flow of a match makes them one of the strongest teams in the region.",
                number: "1"
            },
            shiratorizawa: {
                name: "Shiratorizawa",
                nameJp: "白鳥沢学園高校",
                tagline: '"Strength Above All."',
                description: "Built around overwhelming power and consistency, Shiratorizawa dominates opponents through confidence, skill, and relentless pressure.",
                number: "1"
            },
            inarizaki: {
                name: "Inarizaki",
                nameJp: "稲荷崎高校",
                tagline: '"The Unpredictable."',
                description: "Fearless and explosive, Inarizaki thrives in chaos. Their creativity and confidence allow them to turn even the most difficult situations into opportunities.",
                number: "11"
            },
            fukurodani: {
                name: "Fukurodani",
                nameJp: "梟谷学園高校",
                tagline: '"The Ace Never Gives Up."',
                description: "Energetic and passionate, Fukurodani plays with intensity and spirit. Their determination and unwavering belief in one another make them a formidable team.",
                number: "4"
            }
        };

        const nodes = document.querySelectorAll('.path-node');
        const activeTravelNode = document.getElementById('activeTravelNode');
        const dynamicNameJp = document.getElementById('dynamicNameJp');
        const dynamicName = document.getElementById('dynamicName');
        const dynamicTagline = document.getElementById('dynamicTagline');
        const dynamicHero = document.getElementById('dynamicHero');
        const dynamicDescription = document.getElementById('dynamicDescription');
        const dynamicBgNumber = document.getElementById('dynamicBgNumber');
        const dynamicExploreLink = document.getElementById('dynamicExploreLink');

        let activeSlug = 'karasuno';

        function selectTeam(slug) {
            if (slug === activeSlug) return;
            activeSlug = slug;
            const data = teamData[slug];
            if (!data) return;

            // 1. Update active theme dataset
            teamsSection.setAttribute('data-active-team', slug);

            // 2. Toggle active class on path nodes
            nodes.forEach(node => {
                node.classList.toggle('is-active', node.getAttribute('data-team') === slug);
            });

            // 3. Move traveling active node
            const targetNode = document.querySelector(`.path-node[data-team="${slug}"]`);
            if (targetNode && activeTravelNode) {
                gsap.to(activeTravelNode, {
                    left: targetNode.style.left,
                    top: targetNode.style.top,
                    duration: 0.85,
                    ease: "power3.out",
                    overwrite: "auto"
                });
            }

            // 4. Cinematic GSAP transition for storytelling elements & backdrop number
            const textElements = [dynamicNameJp, dynamicName, dynamicTagline, dynamicHero, dynamicDescription, dynamicExploreLink].filter(el => el);

            // Fade out text elements
            gsap.to(textElements, {
                opacity: 0,
                y: -12,
                duration: 0.22,
                stagger: 0.02,
                ease: "power2.in"
            });

            // Slide and fade out backdrop number
            gsap.to(dynamicBgNumber, {
                opacity: 0,
                x: -30,
                duration: 0.24,
                ease: "power2.in",
                onComplete: () => {
                    // Update content
                    if (dynamicNameJp) dynamicNameJp.textContent = data.nameJp;
                    if (dynamicName) dynamicName.textContent = data.name;
                    if (dynamicTagline) dynamicTagline.textContent = data.tagline;
                    if (dynamicHero && data.hero) dynamicHero.textContent = data.hero;
                    if (dynamicDescription) dynamicDescription.textContent = data.description;
                    if (dynamicBgNumber) dynamicBgNumber.textContent = data.number;
                    if (dynamicExploreLink) {
                        const span = dynamicExploreLink.querySelector('span');
                        if (span) span.textContent = `EXPLORE ${data.name.toUpperCase()}`;
                        dynamicExploreLink.setAttribute('href', `teams/${slug}/index.html`);
                    }

                    // Animate new number in (sliding from right)
                    gsap.fromTo(dynamicBgNumber,
                        { opacity: 0, x: 30 },
                        { opacity: 0.08, x: 0, duration: 0.55, ease: "power3.out" }
                    );

                    // Animate new text in
                    gsap.fromTo(textElements, 
                        { opacity: 0, y: 12 },
                        { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: "power2.out" }
                    );
                }
            });
        }

        // --- Register ScrollTrigger Pinning for Teams Section ---
        if (typeof ScrollTrigger !== 'undefined') {
            const teamSlugs = ['karasuno', 'nekoma', 'aoba-johsai', 'shiratorizawa', 'inarizaki', 'fukurodani'];
            
            ScrollTrigger.create({
                trigger: "#teams",
                start: "top top",
                end: "+=600%",
                pin: true,
                scrub: true,
                onUpdate: (self) => {
                    const progress = self.progress;
                    // Divide progress into 7 parts (6 teams + 1 spacer block at the end)
                    let index = Math.floor(progress * 7);
                    if (index > 5) index = 5; // Clamp to last team (Fukurodani)
                    selectTeam(teamSlugs[index]);
                }
            });
        }
    }
    
    // 5. Journey Section Scroll Animations
    const journeySection = document.getElementById('journey');
    if (journeySection && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {

        // Show/hide sidebar & vertical text when journey is in view
        const journeySidebar = document.querySelector('.journey-sidebar');
        const journeyVerticalText = document.querySelector('.journey-vertical-text');

        ScrollTrigger.create({
            trigger: '#journey',
            start: 'top 80%',
            end: 'bottom 20%',
            onEnter: () => {
                if (journeySidebar) journeySidebar.classList.add('is-visible');
                if (journeyVerticalText) journeyVerticalText.classList.add('is-visible');
            },
            onLeave: () => {
                if (journeySidebar) journeySidebar.classList.remove('is-visible');
                if (journeyVerticalText) journeyVerticalText.classList.remove('is-visible');
            },
            onEnterBack: () => {
                if (journeySidebar) journeySidebar.classList.add('is-visible');
                if (journeyVerticalText) journeyVerticalText.classList.add('is-visible');
            },
            onLeaveBack: () => {
                if (journeySidebar) journeySidebar.classList.remove('is-visible');
                if (journeyVerticalText) journeyVerticalText.classList.remove('is-visible');
            }
        });

        // Update section counter based on which story block is visible
        const journeyCurrent = document.getElementById('journeyCurrent');
        if (journeyCurrent) {
            document.querySelectorAll('.story-block').forEach(block => {
                const storyNum = block.getAttribute('data-story');
                ScrollTrigger.create({
                    trigger: block,
                    start: 'top 60%',
                    end: 'bottom 40%',
                    onEnter: () => { journeyCurrent.textContent = String(storyNum).padStart(2, '0'); },
                    onEnterBack: () => { journeyCurrent.textContent = String(storyNum).padStart(2, '0'); }
                });
            });
        }

        // Progress line — draws as you scroll through journey
        const progressFill = document.getElementById('journeyProgressFill');
        const progressDot = document.getElementById('journeyProgressDot');
        if (progressFill && progressDot) {
            ScrollTrigger.create({
                trigger: '#journey',
                start: 'top top',
                end: 'bottom bottom',
                scrub: true,
                onUpdate: (self) => {
                    const pct = (self.progress * 100).toFixed(2);
                    progressFill.style.height = pct + '%';
                    progressDot.style.top = pct + '%';
                }
            });
        }

        // Hero text reveal
        const heroText = document.querySelector('.journey-hero-text');
        if (heroText) {
            gsap.from(heroText, {
                y: 60,
                opacity: 0,
                duration: 1.2,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: heroText,
                    start: 'top 85%'
                }
            });
        }

        // Hero panel reveal
        const heroPanel = document.querySelector('.journey-hero-panel');
        if (heroPanel) {
            gsap.from(heroPanel, {
                y: 100,
                opacity: 0,
                scale: 0.95,
                duration: 1.4,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: heroPanel,
                    start: 'top 85%'
                }
            });
        }

        // Story panels — slide up with slight rotation + PARALLAX
        const parallaxSpeeds = [-40, -60, -30, -50, -45, -55];
        gsap.utils.toArray('.story-panel').forEach((panel, i) => {
            const direction = i % 2 === 0 ? -3 : 3;

            // Entrance animation
            gsap.from(panel, {
                y: 120,
                opacity: 0,
                rotation: direction,
                duration: 1.2,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: panel,
                    start: 'top 85%'
                }
            });

            // Parallax — panels move at different speeds
            const speed = parallaxSpeeds[i % parallaxSpeeds.length];
            gsap.to(panel, {
                y: speed,
                ease: 'none',
                scrollTrigger: {
                    trigger: panel,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 1.5
                }
            });
        });

        // Story blocks — slide in from alternating sides
        gsap.utils.toArray('.story-block').forEach((block, i) => {
            const fromX = i % 2 === 0 ? -60 : 60;
            gsap.from(block, {
                x: fromX,
                opacity: 0,
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: block,
                    start: 'top 80%'
                }
            });
        });

        // Finale text — dramatic scale entrance
        const finaleText = document.querySelector('.journey-finale-text');
        if (finaleText) {
            gsap.from(finaleText, {
                y: 50,
                opacity: 0,
                scale: 0.9,
                duration: 1.4,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: finaleText,
                    start: 'top 85%'
                }
            });
        }
    }

    // Start loop
    updateCursor();
});
