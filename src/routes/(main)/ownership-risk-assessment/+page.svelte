<script lang="ts">
	import {
		Home,
		Shield,
		FileText,
		Users,
		CheckCircle,
		Star,
		ArrowRight,
		Scale,
		Clock,
		Award,
		TrendingUp,
		AlertTriangle,
		Download,
		Phone,
		Mail,
		MapPin,
	} from "lucide-svelte";
	import { goto } from "$app/navigation";

	function navigateToAssessment() {

		goto("/assessment");
	}

	function navigateToScenarios() {
	
		goto("/scenarios");
	}
</script>

<div class="min-h-screen bg-white">
	<!-- Promotional Banner -->
	<!-- <div class="relative bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white py-4 px-4 text-center overflow-hidden">
		<div class="absolute inset-0 bg-gradient-to-r from-yellow-400/10 to-yellow-300/10"></div>
		<div class="relative max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-6">
			<div class="flex items-center space-x-2">
				<div class="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
				<p class="text-sm sm:text-base font-semibold">
					🚀 Get instant analysis of your property ownership status!
				</p>
			</div>
			<button 
				on:click={navigateToAssessment}
				class="inline-flex items-center px-6 py-2 border-2 border-yellow-400 text-sm font-medium rounded-full text-yellow-400 hover:bg-yellow-400 hover:text-gray-900 transition-all duration-300 transform hover:scale-105"
			>
				Get Expert Recommendations
				<ArrowRight class="ml-2 h-4 w-4" />
			</button>
		</div>
		<p class="text-xs mt-2 opacity-80 relative">
			Based on Supreme Court guidelines & legal precedents in India.
		</p>
	</div> -->

	<!-- Navigation -->
	<!-- <nav class="bg-white shadow-lg sticky top-0 z-50 border-b border-gray-100">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="flex justify-between items-center py-4">
				<div class="flex items-center space-x-3">
					<div class="w-10 h-10 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-xl flex items-center justify-center shadow-lg">
						<Home class="w-6 h-6 text-gray-900" />
					</div>
					<div>
						<h1 class="text-xl font-bold text-gray-900">PropertyGuard</h1>
						<p class="text-xs text-gray-600">Legal Protection Platform</p>
					</div>
				</div>
				
				<div class="hidden md:flex items-center space-x-8">
					<a href="#features" class="text-gray-700 hover:text-yellow-600 font-medium transition-colors">Features</a>
					<a href="#how-it-works" class="text-gray-700 hover:text-yellow-600 font-medium transition-colors">How It Works</a>
					<a href="#testimonials" class="text-gray-700 hover:text-yellow-600 font-medium transition-colors">Reviews</a>
					<a href="#contact" class="text-gray-700 hover:text-yellow-600 font-medium transition-colors">Contact</a>
					<button 
						on:click={navigateToAssessment}
						class="bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900 px-6 py-2 rounded-full font-semibold hover:from-yellow-500 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 shadow-lg"
					>
						Start Assessment
					</button>
				</div>

				<button class="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100">
					<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M4 6h16M4 12h16M4 18h16" />
					</svg>
				</button>
			</div>
		</div>
	</nav> -->

	<!-- Hero Section -->
	<section
		class="relative bg-gradient-to-br from-gray-50 via-white to-yellow-50 py-20 overflow-hidden"
	>
		<div class="absolute inset-0 bg-grid-pattern opacity-5"></div>
		<div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
				<div class="space-y-8">
					<div
						class="inline-flex items-center px-4 py-2 bg-yellow-100 rounded-full text-yellow-800 text-sm font-medium"
					>
						<Award class="w-4 h-4 mr-2" />
						Trusted by 10,000+ Property Owners
					</div>

					<h1
						class="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight"
					>
						Protect Your
						<span
							class="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600"
						>
							Property Rights
						</span>
						Legally
					</h1>

					<p class="text-xl text-gray-600 leading-relaxed max-w-2xl">
						Get instant risk assessment and expert legal guidance
						for your property ownership. Based on Supreme Court
						guidelines and proven legal precedents.
					</p>

					<div class="flex flex-col sm:flex-row gap-4">
						<button
							on:click={navigateToAssessment}
							class="group bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900 px-8 py-4 rounded-xl font-semibold text-lg hover:from-yellow-500 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 shadow-xl flex items-center justify-center"
						>
							Start Free Assessment
							<ArrowRight
								class="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform"
							/>
						</button>

						<button
							on:click={navigateToScenarios}
							class="border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-xl font-semibold text-lg hover:border-yellow-400 hover:text-yellow-600 transition-all duration-300 flex items-center justify-center"
						>
							<FileText class="mr-2 h-5 w-5" />
							View All Scenarios
						</button>
					</div>

					<div class="flex items-center space-x-8 pt-4">
						<div class="flex items-center space-x-2">
							<CheckCircle class="w-5 h-5 text-green-500" />
							<span class="text-gray-600">100% Free Analysis</span
							>
						</div>
						<div class="flex items-center space-x-2">
							<Shield class="w-5 h-5 text-blue-500" />
							<span class="text-gray-600"
								>Legal Expert Verified</span
							>
						</div>
					</div>
				</div>

				<div class="relative">
					<div
						class="absolute inset-0 bg-gradient-to-r from-yellow-400/20 to-yellow-500/20 rounded-3xl transform rotate-6"
					></div>
					<div
						class="relative bg-white rounded-3xl shadow-2xl p-8 transform -rotate-2 hover:rotate-0 transition-transform duration-500"
					>
						<div class="space-y-6">
							<div class="flex items-center justify-between">
								<h3 class="text-xl font-bold text-gray-900">
									Risk Assessment
								</h3>
								<div
									class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center"
								>
									<Shield class="w-6 h-6 text-green-600" />
								</div>
							</div>

							<div class="space-y-4">
								<div
									class="flex items-center justify-between p-3 bg-green-50 rounded-lg"
								>
									<span class="text-green-800 font-medium"
										>Legal Standing</span
									>
									<span class="text-green-600 font-bold"
										>✓ Verified</span
									>
								</div>
								<div
									class="flex items-center justify-between p-3 bg-yellow-50 rounded-lg"
								>
									<span class="text-yellow-800 font-medium"
										>Risk Level</span
									>
									<span class="text-yellow-600 font-bold"
										>LOW</span
									>
								</div>
								<div
									class="flex items-center justify-between p-3 bg-blue-50 rounded-lg"
								>
									<span class="text-blue-800 font-medium"
										>Action Required</span
									>
									<span class="text-blue-600 font-bold"
										>Minimal</span
									>
								</div>
							</div>

							<button
								class="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900 py-3 rounded-lg font-semibold hover:from-yellow-500 hover:to-yellow-600 transition-all duration-300"
							>
								Download Full Report
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- Stats Section -->
	<section class="py-16 bg-gray-900 text-white">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="grid grid-cols-2 lg:grid-cols-4 gap-8">
				<div class="text-center">
					<div class="text-4xl font-bold text-yellow-400 mb-2">
						10,000+
					</div>
					<div class="text-gray-300">Properties Analyzed</div>
				</div>
				<div class="text-center">
					<div class="text-4xl font-bold text-yellow-400 mb-2">
						95%
					</div>
					<div class="text-gray-300">Success Rate</div>
				</div>
				<div class="text-center">
					<div class="text-4xl font-bold text-yellow-400 mb-2">
						24/7
					</div>
					<div class="text-gray-300">Expert Support</div>
				</div>
				<div class="text-center">
					<div class="text-4xl font-bold text-yellow-400 mb-2">
						₹50L+
					</div>
					<div class="text-gray-300">Losses Prevented</div>
				</div>
			</div>
		</div>
	</section>

	<!-- Features Section -->
	<!-- <section id="features" class="py-20 bg-white">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="text-center mb-16">
				<h2 class="text-4xl font-bold text-gray-900 mb-4">
					Why Choose PropertyGuard?
				</h2>
				<p class="text-xl text-gray-600 max-w-3xl mx-auto">
					Comprehensive property legal protection with cutting-edge technology and expert legal guidance
				</p>
			</div>
			
			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
				<div class="group p-8 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-2xl hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
					<div class="w-16 h-16 bg-yellow-400 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
						<Scale class="w-8 h-8 text-gray-900" />
					</div>
					<h3 class="text-xl font-bold text-gray-900 mb-4">Legal Compliance</h3>
					<p class="text-gray-600">
						Based on Supreme Court guidelines and latest legal precedents. Stay compliant with current property laws.
					</p>
				</div>
				
				<div class="group p-8 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
					<div class="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
						<Clock class="w-8 h-8 text-white" />
					</div>
					<h3 class="text-xl font-bold text-gray-900 mb-4">Instant Analysis</h3>
					<p class="text-gray-600">
						Get comprehensive risk assessment in minutes, not weeks. AI-powered analysis with human expert validation.
					</p>
				</div>
				
				<div class="group p-8 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
					<div class="w-16 h-16 bg-green-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
						<Shield class="w-8 h-8 text-white" />
					</div>
					<h3 class="text-xl font-bold text-gray-900 mb-4">Risk Protection</h3>
					<p class="text-gray-600">
						Identify potential legal issues before they become costly problems. Proactive protection for your investment.
					</p>
				</div>
				
				<div class="group p-8 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
					<div class="w-16 h-16 bg-purple-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
						<FileText class="w-8 h-8 text-white" />
					</div>
					<h3 class="text-xl font-bold text-gray-900 mb-4">Detailed Reports</h3>
					<p class="text-gray-600">
						Professional PDF reports with actionable insights, legal recommendations, and step-by-step guidance.
					</p>
				</div>
				
				<div class="group p-8 bg-gradient-to-br from-red-50 to-red-100 rounded-2xl hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
					<div class="w-16 h-16 bg-red-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
						<Users class="w-8 h-8 text-white" />
					</div>
					<h3 class="text-xl font-bold text-gray-900 mb-4">Expert Support</h3>
					<p class="text-gray-600">
						Connect with experienced property lawyers for personalized consultation and legal assistance.
					</p>
				</div>
				
				<div class="group p-8 bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-2xl hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
					<div class="w-16 h-16 bg-indigo-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
						<TrendingUp class="w-8 h-8 text-white" />
					</div>
					<h3 class="text-xl font-bold text-gray-900 mb-4">Value Enhancement</h3>
					<p class="text-gray-600">
						Increase your property's marketability and value by ensuring clear, legally sound ownership documentation.
					</p>
				</div>
			</div>
		</div>
	</section> -->

	<!-- How It Works Section -->
	<!-- <section id="how-it-works" class="py-20 bg-gradient-to-br from-gray-50 to-yellow-50">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="text-center mb-16">
				<h2 class="text-4xl font-bold text-gray-900 mb-4">
					How It Works
				</h2>
				<p class="text-xl text-gray-600 max-w-3xl mx-auto">
					Simple 3-step process to get comprehensive property legal analysis
				</p>
			</div>
			
			<div class="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
				<div class="hidden md:block absolute top-1/2 left-1/3 w-1/3 h-0.5 bg-gradient-to-r from-yellow-400 to-yellow-500 transform -translate-y-1/2"></div>
				<div class="hidden md:block absolute top-1/2 right-1/3 w-1/3 h-0.5 bg-gradient-to-r from-yellow-400 to-yellow-500 transform -translate-y-1/2"></div>
				
				<div class="text-center relative">
					<div class="w-20 h-20 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
						<FileText class="w-10 h-10 text-gray-900" />
					</div>
					<h3 class="text-xl font-bold text-gray-900 mb-4">1. Fill Assessment Form</h3>
					<p class="text-gray-600">
						Provide details about your property ownership, documents, and current situation in our simple form.
					</p>
				</div>
				
				<div class="text-center relative">
					<div class="w-20 h-20 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
						<Scale class="w-10 h-10 text-gray-900" />
					</div>
					<h3 class="text-xl font-bold text-gray-900 mb-4">2. Get Instant Analysis</h3>
					<p class="text-gray-600">
						Our AI-powered system analyzes your situation against legal precedents and provides risk assessment.
					</p>
				</div>
				
				<div class="text-center relative">
					<div class="w-20 h-20 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
						<Download class="w-10 h-10 text-gray-900" />
					</div>
					<h3 class="text-xl font-bold text-gray-900 mb-4">3. Download Report</h3>
					<p class="text-gray-600">
						Receive detailed PDF report with recommendations, next steps, and option to consult legal experts.
					</p>
				</div>
			</div>
			
			<div class="text-center mt-12">
				<button 
					on:click={navigateToAssessment}
					class="bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900 px-8 py-4 rounded-xl font-semibold text-lg hover:from-yellow-500 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 shadow-xl"
				>
					Start Your Assessment Now
				</button>
			</div>
		</div>
	</section> -->

	<!-- Testimonials Section -->
	<!-- <section id="testimonials" class="py-20 bg-white">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="text-center mb-16">
				<h2 class="text-4xl font-bold text-gray-900 mb-4">
					What Our Clients Say
				</h2>
				<p class="text-xl text-gray-600 max-w-3xl mx-auto">
					Trusted by thousands of property owners across India
				</p>
			</div>
			
			<div class="grid grid-cols-1 md:grid-cols-3 gap-8">
				<div class="bg-gradient-to-br from-yellow-50 to-yellow-100 p-8 rounded-2xl shadow-lg">
					<div class="flex items-center mb-4">
						{#each Array(5) as _, i}
							<Star class="w-5 h-5 text-yellow-400 fill-current" />
						{/each}
					</div>
					<p class="text-gray-700 mb-6 italic">
						"PropertyGuard saved me from a major legal issue. The assessment revealed problems with my GPA-based purchase that I never knew existed. Highly recommended!"
					</p>
					<div class="flex items-center">
						<div class="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center mr-4">
							<span class="text-gray-900 font-bold">RK</span>
						</div>
						<div>
							<div class="font-semibold text-gray-900">Rajesh Kumar</div>
							<div class="text-gray-600 text-sm">Property Investor, Mumbai</div>
						</div>
					</div>
				</div>
				
				<div class="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-2xl shadow-lg">
					<div class="flex items-center mb-4">
						{#each Array(5) as _, i}
							<Star class="w-5 h-5 text-yellow-400 fill-current" />
						{/each}
					</div>
					<p class="text-gray-700 mb-6 italic">
						"The detailed PDF report was incredibly helpful. It clearly explained all the risks and provided step-by-step solutions. Professional service!"
					</p>
					<div class="flex items-center">
						<div class="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mr-4">
							<span class="text-white font-bold">PS</span>
						</div>
						<div>
							<div class="font-semibold text-gray-900">Priya Sharma</div>
							<div class="text-gray-600 text-sm">Homeowner, Delhi</div>
						</div>
					</div>
				</div>
				
				<div class="bg-gradient-to-br from-green-50 to-green-100 p-8 rounded-2xl shadow-lg">
					<div class="flex items-center mb-4">
						{#each Array(5) as _, i}
							<Star class="w-5 h-5 text-yellow-400 fill-current" />
						{/each}
					</div>
					<p class="text-gray-700 mb-6 italic">
						"Fast, accurate, and reliable. The legal expert consultation helped me resolve my property dispute efficiently. Worth every penny!"
					</p>
					<div class="flex items-center">
						<div class="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mr-4">
							<span class="text-white font-bold">AM</span>
						</div>
						<div>
							<div class="font-semibold text-gray-900">Amit Mehta</div>
							<div class="text-gray-600 text-sm">Business Owner, Bangalore</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section> -->

	<!-- CTA Section -->
	<!-- <section class="py-20 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white relative overflow-hidden">
		<div class="absolute inset-0 bg-gradient-to-r from-yellow-400/10 to-yellow-300/10"></div>
		<div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
			<h2 class="text-4xl sm:text-5xl font-bold mb-6">
				Protect Your Property Investment Today
			</h2>
			<p class="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
				Don't wait for legal issues to arise. Get comprehensive property risk assessment now and secure your investment.
			</p>
			
			<div class="flex flex-col sm:flex-row gap-4 justify-center items-center">
				<button 
					on:click={navigateToAssessment}
					class="bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900 px-8 py-4 rounded-xl font-semibold text-lg hover:from-yellow-500 hover:to-yellow-600 transition-all duration-300 transform hover:scale-105 shadow-xl flex items-center"
				>
					Start Free Assessment
					<ArrowRight class="ml-2 h-5 w-5" />
				</button>
				
				<div class="flex items-center space-x-4 text-gray-300">
					<div class="flex items-center space-x-2">
						<CheckCircle class="w-5 h-5 text-green-400" />
						<span>100% Free</span>
					</div>
					<div class="flex items-center space-x-2">
						<Shield class="w-5 h-5 text-blue-400" />
						<span>Secure & Private</span>
					</div>
					<div class="flex items-center space-x-2">
						<Clock class="w-5 h-5 text-yellow-400" />
						<span>Instant Results</span>
					</div>
				</div>
			</div>
		</div>
	</section> -->

	<!-- Footer -->
	<!-- <footer id="contact" class="bg-gray-900 text-white py-16">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="grid grid-cols-1 md:grid-cols-4 gap-8">
				<div class="col-span-1 md:col-span-2">
					<div class="flex items-center space-x-3 mb-6">
						<div class="w-12 h-12 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-xl flex items-center justify-center">
							<Home class="w-7 h-7 text-gray-900" />
						</div>
						<div>
							<h3 class="text-2xl font-bold">PropertyGuard</h3>
							<p class="text-gray-400">Legal Protection Platform</p>
						</div>
					</div>
					<p class="text-gray-400 mb-6 max-w-md">
						Comprehensive property ownership guidance based on Supreme Court guidelines and legal precedents. 
						Protecting your property investments with expert legal analysis.
					</p>
					<div class="flex space-x-4">
						<div class="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-yellow-400 hover:text-gray-900 transition-colors cursor-pointer">
							<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
								<path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
							</svg>
						</div>
						<div class="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-yellow-400 hover:text-gray-900 transition-colors cursor-pointer">
							<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
								<path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"/>
							</svg>
						</div>
						<div class="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-yellow-400 hover:text-gray-900 transition-colors cursor-pointer">
							<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
								<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
							</svg>
						</div>
					</div>
				</div>
				
				<div>
					<h4 class="font-semibold mb-6 text-yellow-400">Quick Links</h4>
					<ul class="space-y-3 text-gray-400">
						<li><button on:click={navigateToAssessment} class="hover:text-white transition-colors">Risk Assessment</button></li>
						<li><button on:click={navigateToScenarios} class="hover:text-white transition-colors">All Scenarios</button></li>
						<li><a href="#features" class="hover:text-white transition-colors">Features</a></li>
						<li><a href="#how-it-works" class="hover:text-white transition-colors">How It Works</a></li>
						<li><a href="#testimonials" class="hover:text-white transition-colors">Testimonials</a></li>
					</ul>
				</div>
				
				<div>
					<h4 class="font-semibold mb-6 text-yellow-400">Contact Info</h4>
					<ul class="space-y-3 text-gray-400">
						<li class="flex items-center space-x-3">
							<Phone class="w-4 h-4" />
							<span>+91 98765 43210</span>
						</li>
						<li class="flex items-center space-x-3">
							<Mail class="w-4 h-4" />
							<span>help@propertyguard.in</span>
						</li>
						<li class="flex items-center space-x-3">
							<MapPin class="w-4 h-4" />
							<span>Mumbai, India</span>
						</li>
					</ul>
				</div>
			</div>
			
			<div class="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
				<p class="text-gray-400 text-sm">
					&copy; 2025 PropertyGuard. All rights reserved.
				</p>
				<div class="flex space-x-6 mt-4 md:mt-0">
					<a href="#" class="text-gray-400 hover:text-white text-sm transition-colors">Privacy Policy</a>
					<a href="#" class="text-gray-400 hover:text-white text-sm transition-colors">Terms of Service</a>
					<a href="#" class="text-gray-400 hover:text-white text-sm transition-colors">Legal Disclaimer</a>
				</div>
			</div>
		</div>
	</footer> -->
</div>
