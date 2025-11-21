import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import Footer from '@/components/Footer';

const PrivacyPolicyPage: React.FC = () => {
  // Force dark mode for the privacy policy page
  useEffect(() => {
    document.documentElement.classList.add('dark');
    // Cleanup function to remove the dark class when component unmounts
    return () => {
      // Only remove dark class if user's preference is not dark
      const isDarkPreferred = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme !== 'dark' && (savedTheme !== 'system' || !isDarkPreferred)) {
        document.documentElement.classList.remove('dark');
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-white flex flex-col">
      <main className="flex-grow container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <Button asChild variant="outline">
              <Link to="/">&larr; Back to Home</Link>
            </Button>
          </div>
          <div className="privacy-policy-content bg-black/20 p-8 rounded-lg border border-white/10 backdrop-blur-md">
            <style dangerouslySetInnerHTML={{
              __html: `
                [data-custom-class='body'], [data-custom-class='body'] * {
                  background: transparent !important;
                }
                [data-custom-class='title'], [data-custom-class='title'] * {
                  font-family: Arial !important;
                  font-size: 26px !important;
                  color: #FFFFFF !important;
                }
                [data-custom-class='subtitle'], [data-custom-class='subtitle'] * {
                  font-family: Arial !important;
                  color: #D1D5DB !important; /* light gray */
                  font-size: 14px !important;
                }
                [data-custom-class='heading_1'], [data-custom-class='heading_1'] * {
                  font-family: Arial !important;
                  font-size: 19px !important;
                  color: #FFFFFF !important;
                }
                [data-custom-class='heading_2'], [data-custom-class='heading_2'] * {
                  font-family: Arial !important;
                  font-size: 17px !important;
                  color: #FFFFFF !important;
                }
                [data-custom-class='body_text'], [data-custom-class='body_text'] * {
                  color: #D1D5DB !important; /* light gray */
                  font-size: 14px !important;
                  font-family: Arial !important;
                }
                [data-custom-class='link'], [data-custom-class='link'] * {
                  color: #60A5FA !important; /* light blue */
                  font-size: 14px !important;
                  font-family: Arial !important;
                  word-break: break-word !important;
                }
              `
            }} />
            
            <div data-custom-class="body">
              <div>
                <strong>
                  <span style={{ fontSize: '26px' }}>
                    <span data-custom-class="title">
                      <h1>PRIVACY POLICY</h1>
                    </span>
                  </span>
                </strong>
              </div>
              <div>
                <span style={{ color: 'rgb(127, 127, 127)' }}>
                  <strong>
                    <span style={{ fontSize: '15px' }}>
                      <span data-custom-class="subtitle">Last updated August 06, 2025</span>
                    </span>
                  </strong>
                </span>
              </div>
              <div><br /></div>
              <div><br /></div>
              <div><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <span style={{ color: 'rgb(127, 127, 127)' }}>
                  <span style={{ color: 'rgb(89, 89, 89)', fontSize: '15px' }}>
                    <span data-custom-class="body_text">
                      This Privacy Notice for Trustybits Inc. ("we," "us," or "our"), describes how and why we might access, collect, store, use, and/or share ("process") your personal information when you use our services ("Services"), including when you:
                    </span>
                  </span>
                </span>
              </div>
              <ul>
                <li data-custom-class="body_text" style={{ lineHeight: 1.5 }}>
                  <span style={{ fontSize: '15px', color: 'rgb(89, 89, 89)' }}>
                    <span data-custom-class="body_text">
                      Visit our website at <span style={{ color: 'rgb(0, 58, 250)' }}>
                        <a href="https://joju.app" target="_blank" data-custom-class="link">https://joju.app</a>
                      </span> or any website of ours that links to this Privacy Notice
                    </span>
                  </span>
                </li>
              </ul>
              <div style={{ lineHeight: 1.5 }}>
                <span style={{ fontSize: '15px', color: 'rgb(89, 89, 89)' }}>
                  <span data-custom-class="body_text">
                    Engage with us in other related ways, including any sales, marketing, or events
                  </span>
                </span>
              </div>
              <div style={{ lineHeight: 1.5 }}>
                <span style={{ fontSize: '15px' }}>
                  <span style={{ color: 'rgb(127, 127, 127)' }}>
                    <span data-custom-class="body_text">
                      <strong>Questions or concerns? </strong>Reading this Privacy Notice will help you understand your privacy rights and choices. We are responsible for making decisions about how your personal information is processed. If you do not agree with our policies and practices, please do not use our Services. If you still have any questions or concerns, please contact us at support@trustybits.com.
                    </span>
                  </span>
                </span>
              </div>
              <div style={{ lineHeight: 1.5 }}><br /></div>
              <div style={{ lineHeight: 1.5 }}><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <strong>
                  <span style={{ fontSize: '15px' }}>
                    <span data-custom-class="heading_1">
                      <h2>SUMMARY OF KEY POINTS</h2>
                    </span>
                  </span>
                </strong>
              </div>
              <div style={{ lineHeight: 1.5 }}>
                <span style={{ fontSize: '15px' }}>
                  <span data-custom-class="body_text">
                    <strong><em>This summary provides key points from our Privacy Notice, but you can find out more details about any of these topics by clicking the link following each key point or by using our </em></strong>
                  </span>
                </span>
                <a data-custom-class="link" href="#toc">
                  <span style={{ color: 'rgb(0, 58, 250)', fontSize: '15px' }}>
                    <span data-custom-class="body_text"><strong><em>table of contents</em></strong></span>
                  </span>
                </a>
                <span style={{ fontSize: '15px' }}>
                  <span data-custom-class="body_text"><strong><em> below to find the section you are looking for.</em></strong></span>
                </span>
              </div>
              <div style={{ lineHeight: 1.5 }}><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <span style={{ fontSize: '15px' }}>
                  <span data-custom-class="body_text">
                    <strong>What personal information do we process?</strong> When you visit, use, or navigate our Services, we may process personal information depending on how you interact with us and the Services, the choices you make, and the products and features you use. Learn more about 
                  </span>
                </span>
                <a data-custom-class="link" href="#personalinfo">
                  <span style={{ color: 'rgb(0, 58, 250)', fontSize: '15px' }}>
                    <span data-custom-class="body_text">personal information you disclose to us</span>
                  </span>
                </a>
                <span data-custom-class="body_text">.</span>
              </div>
              <div style={{ lineHeight: 1.5 }}><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <span style={{ fontSize: '15px' }}>
                  <span data-custom-class="body_text">
                    <strong>Do we process any sensitive personal information? </strong>Some of the information may be considered "special" or "sensitive" in certain jurisdictions, for example your racial or ethnic origins, sexual orientation, and religious beliefs. We do not process sensitive personal information.
                  </span>
                </span>
              </div>
              <div style={{ lineHeight: 1.5 }}><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <span style={{ fontSize: '15px' }}>
                  <span data-custom-class="body_text">
                    <strong>Do we collect any information from third parties?</strong> We may collect information from public databases, marketing partners, social media platforms, and other outside sources. Learn more about 
                  </span>
                </span>
                <a data-custom-class="link" href="#othersources">
                  <span style={{ color: 'rgb(0, 58, 250)', fontSize: '15px' }}>
                    <span data-custom-class="body_text">information collected from other sources</span>
                  </span>
                </a>
                <span data-custom-class="body_text">.</span>
              </div>
              <div style={{ lineHeight: 1.5 }}><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <span style={{ fontSize: '15px' }}>
                  <span data-custom-class="body_text">
                    <strong>How do we process your information?</strong> We process your information to provide, improve, and administer our Services, communicate with you, for security and fraud prevention, and to comply with law. We may also process your information for other purposes with your consent. We process your information only when we have a valid legal reason to do so. Learn more about 
                  </span>
                </span>
                <a data-custom-class="link" href="#infouse">
                  <span style={{ color: 'rgb(0, 58, 250)', fontSize: '15px' }}>
                    <span data-custom-class="body_text">how we process your information</span>
                  </span>
                </a>
                <span data-custom-class="body_text">.</span>
              </div>
              <div style={{ lineHeight: 1.5 }}><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <span style={{ fontSize: '15px' }}>
                  <span data-custom-class="body_text">
                    Want to learn more about what we do with any information we collect? 
                  </span>
                </span>
                <a data-custom-class="link" href="#toc">
                  <span style={{ color: 'rgb(0, 58, 250)', fontSize: '15px' }}>
                    <span data-custom-class="body_text">Review the Privacy Notice in full</span>
                  </span>
                </a>
                <span style={{ fontSize: '15px' }}>
                  <span data-custom-class="body_text">.</span>
                </span>
              </div>

              <div id="toc" style={{ lineHeight: 1.5 }}><br /><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <strong>
                  <span style={{ fontSize: '15px' }}>
                    <span data-custom-class="heading_1">
                      <h2>TABLE OF CONTENTS</h2>
                    </span>
                  </span>
                </strong>
              </div>
              <ol style={{ listStyleType: 'decimal', paddingLeft: '30px' }}>
                <li><a data-custom-class="link" href="#personalinfo"><span style={{ fontSize: '15px' }}>WHAT INFORMATION DO WE COLLECT?</span></a></li>
                <li><a data-custom-class="link" href="#infouse"><span style={{ fontSize: '15px' }}>HOW DO WE PROCESS YOUR INFORMATION?</span></a></li>
                <li><a data-custom-class="link" href="#infoshare"><span style={{ fontSize: '15px' }}>WHEN AND WITH WHOM DO WE SHARE YOUR PERSONAL INFORMATION?</span></a></li>
                <li><a data-custom-class="link" href="#cookies"><span style={{ fontSize: '15px' }}>DO WE USE COOKIES AND OTHER TRACKING TECHNOLOGIES?</span></a></li>
                <li><a data-custom-class="link" href="#inforetain"><span style={{ fontSize: '15px' }}>HOW LONG DO WE KEEP YOUR INFORMATION?</span></a></li>
                <li><a data-custom-class="link" href="#infosafe"><span style={{ fontSize: '15px' }}>HOW DO WE KEEP YOUR INFORMATION SAFE?</span></a></li>
                <li><a data-custom-class="link" href="#infominors"><span style={{ fontSize: '15px' }}>DO WE COLLECT INFORMATION FROM MINORS?</span></a></li>
                <li><a data-custom-class="link" href="#privacyrights"><span style={{ fontSize: '15px' }}>WHAT ARE YOUR PRIVACY RIGHTS?</span></a></li>
                <li><a data-custom-class="link" href="#dnt"><span style={{ fontSize: '15px' }}>CONTROLS FOR DO-NOT-TRACK FEATURES</span></a></li>
                <li><a data-custom-class="link" href="#policyupdates"><span style={{ fontSize: '15px' }}>DO WE MAKE UPDATES TO THIS NOTICE?</span></a></li>
                <li><a data-custom-class="link" href="#contact"><span style={{ fontSize: '15px' }}>HOW CAN YOU CONTACT US ABOUT THIS NOTICE?</span></a></li>
              </ol>

              <div id="personalinfo" style={{ lineHeight: 1.5 }}><br /><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <strong>
                  <span style={{ fontSize: '15px' }}>
                    <span data-custom-class="heading_1">
                      <h3>1. WHAT INFORMATION DO WE COLLECT?</h3>
                    </span>
                  </span>
                </strong>
              </div>
              <div style={{ lineHeight: 1.5 }}>
                 <span data-custom-class="body_text">We collect personal information that you voluntarily provide to us when you express an interest in obtaining information about us or our products and Services, when you participate in activities on the Services, or otherwise when you contact us. The personal information that we collect depends on the context of your interactions with us and the Services, the choices you make, and the products and features you use.</span>
              </div>

              <div id="infouse" style={{ lineHeight: 1.5 }}><br /><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <strong>
                  <span style={{ fontSize: '15px' }}>
                    <span data-custom-class="heading_1">
                      <h3>2. HOW DO WE PROCESS YOUR INFORMATION?</h3>
                    </span>
                  </span>
                </strong>
              </div>
              <div style={{ lineHeight: 1.5 }}>
                 <span data-custom-class="body_text">We process your information to provide, improve, and administer our Services, communicate with you, for security and fraud prevention, and to comply with law. We may also process your information for other purposes with your consent. We process your information only when we have a valid legal reason to do so.</span>
              </div>

              <div id="infoshare" style={{ lineHeight: 1.5 }}><br /><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <strong>
                  <span style={{ fontSize: '15px' }}>
                    <span data-custom-class="heading_1">
                      <h3>3. WHEN AND WITH WHOM DO WE SHARE YOUR PERSONAL INFORMATION?</h3>
                    </span>
                  </span>
                </strong>
              </div>
              <div style={{ lineHeight: 1.5 }}>
                 <span data-custom-class="body_text">We may share information in specific situations and with specific categories of third parties. We may share your data with third-party vendors, service providers, contractors, or agents who perform services for us or on our behalf and require access to such information to do that work.</span>
              </div>

              <div id="cookies" style={{ lineHeight: 1.5 }}><br /><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <strong>
                  <span style={{ fontSize: '15px' }}>
                    <span data-custom-class="heading_1">
                      <h3>4. DO WE USE COOKIES AND OTHER TRACKING TECHNOLOGIES?</h3>
                    </span>
                  </span>
                </strong>
              </div>
              <div style={{ lineHeight: 1.5 }}>
                 <span data-custom-class="body_text">We may use cookies and similar tracking technologies to access or store information. Specific information about how we use such technologies and how you can refuse certain cookies is set out in our Cookie Notice.</span>
              </div>

              <div id="inforetain" style={{ lineHeight: 1.5 }}><br /><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <strong>
                  <span style={{ fontSize: '15px' }}>
                    <span data-custom-class="heading_1">
                      <h3>5. HOW LONG DO WE KEEP YOUR INFORMATION?</h3>
                    </span>
                  </span>
                </strong>
              </div>
              <div style={{ lineHeight: 1.5 }}>
                 <span data-custom-class="body_text">We keep your information for as long as necessary to fulfill the purposes outlined in this privacy notice unless otherwise required by law.</span>
              </div>

              <div id="infosafe" style={{ lineHeight: 1.5 }}><br /><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <strong>
                  <span style={{ fontSize: '15px' }}>
                    <span data-custom-class="heading_1">
                      <h3>6. HOW DO WE KEEP YOUR INFORMATION SAFE?</h3>
                    </span>
                  </span>
                </strong>
              </div>
              <div style={{ lineHeight: 1.5 }}>
                 <span data-custom-class="body_text">We aim to protect your personal information through a system of organizational and technical security measures. However, despite our safeguards and efforts to secure your information, no electronic transmission over the Internet or information storage technology can be guaranteed to be 100% secure.</span>
              </div>

              <div id="infominors" style={{ lineHeight: 1.5 }}><br /><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <strong>
                  <span style={{ fontSize: '15px' }}>
                    <span data-custom-class="heading_1">
                      <h3>7. DO WE COLLECT INFORMATION FROM MINORS?</h3>
                    </span>
                  </span>
                </strong>
              </div>
              <div style={{ lineHeight: 1.5 }}>
                 <span data-custom-class="body_text">We do not knowingly collect data from or market to children under 18 years of age.</span>
              </div>

              <div id="privacyrights" style={{ lineHeight: 1.5 }}><br /><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <strong>
                  <span style={{ fontSize: '15px' }}>
                    <span data-custom-class="heading_1">
                      <h3>8. WHAT ARE YOUR PRIVACY RIGHTS?</h3>
                    </span>
                  </span>
                </strong>
              </div>
              <div style={{ lineHeight: 1.5 }}>
                 <span data-custom-class="body_text">You may review, change, or terminate your account at any time. In some regions, such as the European Economic Area (EEA) and United Kingdom (UK), you have rights that allow you greater access to and control over your personal information.</span>
              </div>

              <div id="dnt" style={{ lineHeight: 1.5 }}><br /><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <strong>
                  <span style={{ fontSize: '15px' }}>
                    <span data-custom-class="heading_1">
                      <h3>9. CONTROLS FOR DO-NOT-TRACK FEATURES</h3>
                    </span>
                  </span>
                </strong>
              </div>
              <div style={{ lineHeight: 1.5 }}>
                 <span data-custom-class="body_text">Most web browsers and some mobile operating systems and mobile applications include a Do-Not-Track ("DNT") feature or setting you can activate to signal your privacy preference not to have data about your online browsing activities monitored and collected. At this stage, no uniform technology standard for recognizing and implementing DNT signals has been finalized. As such, we do not currently respond to DNT browser signals or any other mechanism that automatically communicates your choice not to be tracked online.</span>
              </div>

              <div id="policyupdates" style={{ lineHeight: 1.5 }}><br /><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <strong>
                  <span style={{ fontSize: '15px' }}>
                    <span data-custom-class="heading_1">
                      <h3>10. DO WE MAKE UPDATES TO THIS NOTICE?</h3>
                    </span>
                  </span>
                </strong>
              </div>
              <div style={{ lineHeight: 1.5 }}>
                 <span data-custom-class="body_text">We may update this privacy notice from time to time. The updated version will be indicated by an updated "Revised" date and the updated version will be effective as soon as it is accessible.</span>
              </div>

              <div id="contact" style={{ lineHeight: 1.5 }}><br /><br /></div>
              <div style={{ lineHeight: 1.5 }}>
                <strong>
                  <span style={{ fontSize: '15px' }}>
                    <span data-custom-class="heading_1">
                      <h3>11. HOW CAN YOU CONTACT US ABOUT THIS NOTICE?</h3>
                    </span>
                  </span>
                </strong>
              </div>
              <div style={{ lineHeight: 1.5 }}>
                 <span data-custom-class="body_text">If you have questions or comments about this notice, you may email us at support@trustybits.com.</span>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PrivacyPolicyPage;
