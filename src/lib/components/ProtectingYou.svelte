<script>
    const features = [
        {
            title: "Safe Loan Comparisons",
            description:
                "Ensuring safe and reliable <a href='get-started/how-can-we-help' class='underline underline-offset-4 text-linkColor hover:no-underline font-Paragraph text-subParaFont cursor-pointer'>loan comparisons</a> across trusted banking partners.",
            icon: "/icons/contact.svg",
        },
        {
            title: "Data Protection",
            description:
                "Protecting your sensitive data with advanced <a href='privacy-policy' class='underline underline-offset-4 text-linkColor hover:no-underline font-Paragraph text-subParaFont cursor-pointer'>security measures</a>.",
            icon: "/icons/appointment.svg",
        },
        {
            title: "Fraud Prevention",
            description:
                "Leveraging fraud prevention technology to keep your information secure.",
            icon: "/icons/manageLoan2.svg",
        },
        {
            title: "Secure Transactions",
            description:
                "Facilitating secure transactions with over 50 partnered banks.",
            icon: "/icons/msg.svg",
        },
        {
            title: "Avoiding Scams",
            description:
                "Helping you identify and avoid scams during loan applications.",
            icon: "/icons/msg.svg",
        },
        {
            title: "Financial Safety",
            description:
                "Dedicated to ensuring your financial safety and peace of mind.",
            icon: "/icons/msg.svg",
        },
    ];
</script>

<div class="px-[2rem] pt-5 lg:px-[4rem]">
    <div class="border-b border-borderColor" id="protectYou">
        <div class="flex flex-col">
            <h2 class="font-ThirdHead text-mobSubHead md:text-start md:text-miniHeadFont lg:text-minHeadFont">
                Protecting you is our priority
            </h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-5">
                {#each features as feature}
                    <a class="text-black">
                        <div class="relative flex items-start gap-2 md:gap-5 py-[1.5rem] lg:py-[3rem]">
                            <img src={feature.icon} alt="icons" class="relative z-10 -top-2 h-8" />
                            <div class="flex flex-col gap-4">
                                <h2 class="font-ThirdHead text-minSubHead">{feature.title}</h2>
                                <p class="font-Paragraph text-minParaFont">{@html feature.description}</p>
                            </div>
                        </div>
                    </a>
                {/each}
            </div>
        </div>
    </div>
</div>
