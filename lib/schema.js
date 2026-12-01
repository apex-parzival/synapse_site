// Content schema and defaults, generated from the WordPress theme (inc/content.php).
export const SCHEMA = {
	"brand.name": {
		"type": "text",
		"default": "Synapse Medical Centre"
	},
	"brand.logo": {
		"type": "image",
		"default": "img/logo.png"
	},
	"nav.home": {
		"type": "text",
		"default": "Home"
	},
	"nav.about": {
		"type": "text",
		"default": "About us"
	},
	"nav.staff": {
		"type": "text",
		"default": "Staff login"
	},
	"home.hero.title1": {
		"type": "text",
		"default": "Dedicated to"
	},
	"home.hero.title2": {
		"type": "text",
		"default": "serving you"
	},
	"home.hero.lead": {
		"type": "text",
		"default": "At <strong>Synapse Medical Centre</strong>, we are dedicated to enhancing our patients’ quality of life through a preventative and evidence based practice of medicine and chronic disease management."
	},
	"home.hero.button": {
		"type": "text",
		"default": "Learn More"
	},
	"home.hero.image": {
		"type": "image",
		"default": "img/care-lg.jpg"
	},
	"home.expertise.title": {
		"type": "text",
		"default": "Our <em>expertise</em>"
	},
	"home.expertise.image": {
		"type": "image",
		"default": "img/hands-lg.jpg"
	},
	"home.expertise.items": {
		"type": "list",
		"fields": {
			"text": "text",
			"icon": "icon"
		},
		"default": [
			{
				"text": "Treat a wide range of medical conditions",
				"icon": "stethoscope"
			},
			{
				"text": "Coordinate care with other professionals",
				"icon": "network"
			},
			{
				"text": "Comprehensive Patient Care including medical and emotional needs",
				"icon": "heart-pulse"
			},
			{
				"text": "Build long term relationships with patients",
				"icon": "hands"
			},
			{
				"text": "Provide information and techniques to help patients take control their health",
				"icon": "bulb"
			},
			{
				"text": "Focus on preventing illness as well as treating it",
				"icon": "shield"
			}
		]
	},
	"home.services.title": {
		"type": "text",
		"default": "Our <em>services</em>"
	},
	"home.services.image": {
		"type": "image",
		"default": "img/clinicians.jpg"
	},
	"home.services.items": {
		"type": "list",
		"fields": {
			"text": "text",
			"icon": "icon"
		},
		"default": [
			{
				"text": "Women’s Health",
				"icon": "female"
			},
			{
				"text": "Psychiatry Services",
				"icon": "brain"
			},
			{
				"text": "Wellness visits",
				"icon": "leaf"
			},
			{
				"text": "Physical exams",
				"icon": "clipboard"
			},
			{
				"text": "Sick visits",
				"icon": "thermo"
			},
			{
				"text": "Chronic disease management",
				"icon": "pulse"
			},
			{
				"text": "Preventive care",
				"icon": "shield"
			},
			{
				"text": "Behavioral Health",
				"icon": "smile"
			},
			{
				"text": "Coordination of care",
				"icon": "network"
			}
		]
	},
	"home.team.title": {
		"type": "text",
		"default": "Our professional <em>team</em>"
	},
	"home.team.text": {
		"type": "text",
		"default": "With a dedicated team of professionals we are here to guide our patients and their families at every step of the way through their health journey with a focus on patient centered care, responsive service and treatment outcomes"
	},
	"home.team.button": {
		"type": "text",
		"default": "Learn More"
	},
	"home.team.image": {
		"type": "image",
		"default": "img/team-clinic-lg.jpg"
	},
	"about.hero.title1": {
		"type": "text",
		"default": "Dedicated to"
	},
	"about.hero.title2": {
		"type": "text",
		"default": "serving you"
	},
	"about.hero.lead": {
		"type": "text",
		"default": "At <strong>Synapse Medical Centre</strong>, we are dedicated to enhancing our patients quality of life through a preventative and evidence based practice of medicine and chronic disease management. <br>We understand how closely your health is tied to your work and family life and are committed to helping you and your family needs for a lifetime."
	},
	"about.hero.image": {
		"type": "image",
		"default": "img/hands-lg.jpg"
	},
	"about.team.title": {
		"type": "text",
		"default": "Our <em>Team</em>"
	},
	"about.team.text": {
		"type": "text",
		"default": "With a dedicated team of professionals we are here to guide our patients and their families at every step of the way through their health journey with a focus on patient centered care, responsive service and treatment outcomes"
	},
	"about.team.image": {
		"type": "image",
		"default": "img/team-clinic-lg.jpg"
	},
	"team.people": {
		"type": "list",
		"fields": {
			"photo": "image",
			"name": "text",
			"role": "text",
			"badge": "text",
			"bio": "text",
			"icon": "icon",
			"soon": "flag"
		},
		"default": [
			{
				"photo": "img/raghu-dandugula.avif",
				"name": "Raghu Dandugula<span class=\"creds\">, MD, CCFP</span>",
				"role": "Family Physician",
				"badge": "",
				"bio": "Dr Dandugula, also known as Dr D, is a certified Primary Care Physician. He has undergone extensive training spanning a number of countries including India, United Kingdom, and Canada. He believes in compassionate and patient centered care.",
				"icon": "stethoscope"
			},
			{
				"photo": "img/obianuju-unaigwe.jpg",
				"name": "Dr.Obianuju Unaigwe (Dr.Obi), <br><span class=\"creds\">MBBS, LMCC, CCFP</span>",
				"role": "Family Physician",
				"badge": "Accepting new patients for appointments.",
				"bio": "Dr. Obi is a compassionate and experienced Family Physician with over 7 years of medical practice, both internationally and in Calgary, Alberta. As a certified member of the Canadian College of Family Physicians (CCFP), Dr. Obi offers comprehensive care across all stages of life.",
				"icon": "stethoscope"
			},
			{
				"photo": "img/lovepreet-kaur.avif",
				"name": "Lovepreet Kaur",
				"role": "Practice Manager",
				"badge": "",
				"bio": "LovePreet brings her expertise in patient management and clinic operation. A versatile professional who thrives on building lasting relations with our clientele and provides exceptional expertise in management of day to day activities at our medical centre.",
				"icon": "briefcase"
			},
			{
				"photo": "img/blanche-vigare.jpg",
				"name": "Blanche Vigare",
				"role": "Front Office Manager",
				"badge": "",
				"bio": "Blanche with over a decade of experience in customer service in healthcare. She brings her passion to achieve excellence in child and elderly care. Her personal experiences shape her deeper understanding of patients’ emotions and needs, ensuring they are valued and engaged during their visits with us.",
				"icon": "desk"
			}
		]
	},
	"team.soon_label": {
		"type": "text",
		"default": "Profile coming soon"
	},
	"contact.title": {
		"type": "text",
		"default": "Connect with <em>us</em>"
	},
	"contact.name": {
		"type": "text",
		"default": "Synapse Medical Centre"
	},
	"contact.address": {
		"type": "text",
		"default": "14339, Macleod Trail SW, Calgary T2Y 1M7"
	},
	"contact.phone_label": {
		"type": "text",
		"default": "Call:"
	},
	"contact.phone": {
		"type": "text",
		"default": "587-355-5492"
	},
	"contact.fax": {
		"type": "text",
		"default": "Fax: 855-564-1210"
	},
	"contact.timings": {
		"type": "text",
		"default": "Timings:"
	},
	"contact.hours": {
		"type": "list",
		"fields": {
			"day": "text",
			"time": "text"
		},
		"default": [
			{
				"day": "Monday to Friday:",
				"time": "8:30 AM to 6:30 PM"
			},
			{
				"day": "Saturday:",
				"time": "8:30 AM to 5:00 PM"
			}
		]
	},
	"footer.menu": {
		"type": "text",
		"default": "Menu"
	},
	"footer.connect": {
		"type": "text",
		"default": "Connect with us"
	},
	"footer.copy": {
		"type": "text",
		"default": "© 2026 Synapse Medical Centre"
	}
};

export const ICONS = ["stethoscope", "heart-pulse", "heart", "network", "hands", "bulb", "shield", "female", "brain", "leaf", "clipboard", "thermo", "pulse", "smile", "users", "pill", "eye", "calendar", "plus", "briefcase", "desk", "clock", "building", "phone", "pin", "spark"];
